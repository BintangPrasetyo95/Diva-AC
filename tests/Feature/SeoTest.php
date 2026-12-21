<?php

namespace Tests\Feature;

use App\Models\ServiceItem;
use App\Models\StoreSetting;
use App\Support\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // A running Vite dev SSR server would add its own <title>; test the plain root view.
        config(['inertia.ssr.enabled' => false]);
    }

    private function service(string $slug, bool $active = true): ServiceItem
    {
        return ServiceItem::create([
            'slug' => $slug,
            'title_id' => "Layanan {$slug}",
            'title_en' => "Service {$slug}",
            'description_id' => 'Deskripsi layanan.',
            'description_en' => 'Service description.',
            'is_active' => $active,
            'order' => 1,
        ]);
    }

    public function test_robots_txt_points_to_the_sitemap_and_hides_the_admin_area(): void
    {
        $this->get('/robots.txt')->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
            ->assertSee('Sitemap: '.Seo::url('/sitemap.xml'), false)
            ->assertSee('Disallow: /admin/', false);
    }

    public function test_sitemap_lists_public_pages_and_only_active_services(): void
    {
        $this->service('cuci-ac');
        $this->service('rahasia', active: false);

        $response = $this->get('/sitemap.xml')->assertOk();

        $this->assertStringContainsString('application/xml', $response->headers->get('Content-Type'));

        foreach (['', '/spareparts', '/booking', '/privacy', '/services/info/cuci-ac'] as $path) {
            $response->assertSee('<loc>'.Seo::url($path ?: '/').'</loc>', false);
        }

        $response->assertDontSee('rahasia', false);
        $response->assertDontSee('/login', false);
    }

    public function test_home_page_has_server_rendered_seo_tags_and_a_single_title(): void
    {
        $html = $this->get('/')->assertOk()->getContent();

        $this->assertSame(1, substr_count($html, '<title'));
        $this->assertStringContainsString('<title inertia>Diva AC</title>', $html);
        $this->assertStringContainsString('<link rel="canonical" href="'.Seo::url('/').'">', $html);
        $this->assertStringContainsString('<meta property="og:title" content="Diva AC">', $html);
        $this->assertStringContainsString('<meta property="og:url" content="'.Seo::url('/').'">', $html);
        $this->assertStringContainsString('<meta name="twitter:card"', $html);
        $this->assertStringNotContainsString('noindex', $html);
        $this->assertSame(1, substr_count($html, 'name="description"'));
    }

    public function test_home_page_describes_the_workshop_as_structured_data(): void
    {
        StoreSetting::create([
            'name' => 'Diva AC',
            'phone' => '0721123456',
            'address' => 'Jl. Contoh 1, Lampung Tengah',
            'instagram_link' => 'https://www.instagram.com/diva_ac50/',
            'opening_hours' => ['Monday' => ['open' => '08:00', 'close' => '17:00', 'is_closed' => false], 'Sunday' => ['open' => '', 'close' => '', 'is_closed' => true]],
        ]);

        $html = $this->get('/')->getContent();
        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $m);
        $data = json_decode($m[1] ?? 'null', true);

        $this->assertSame('AutoRepair', $data['@type']);
        $this->assertSame('Diva AC', $data['name']);
        $this->assertSame('0721123456', $data['telephone']);
        $this->assertSame('Jl. Contoh 1, Lampung Tengah', $data['address']['streetAddress']);
        $this->assertSame(['https://www.instagram.com/diva_ac50/'], $data['sameAs']);
        $this->assertCount(1, $data['openingHoursSpecification']);
        $this->assertSame(['Monday'], $data['openingHoursSpecification'][0]['dayOfWeek']);
        $this->assertSame('08:00', $data['openingHoursSpecification'][0]['opens']);
    }

    public function test_structured_data_cannot_break_out_of_its_script_tag(): void
    {
        StoreSetting::create(['name' => '</script><script>alert(1)</script>']);

        $html = $this->get('/')->getContent();

        $this->assertStringNotContainsString('</script><script>alert(1)', $html);
        $this->assertSame(1, substr_count($html, 'application/ld+json'));
    }

    public function test_service_page_is_indexable_with_its_own_title(): void
    {
        $this->service('cuci-ac');

        $html = $this->get('/services/info/cuci-ac')->assertOk()->getContent();

        $this->assertStringContainsString('<title inertia>Layanan cuci-ac - Diva AC</title>', $html);
        $this->assertStringContainsString('<link rel="canonical" href="'.Seo::url('/services/info/cuci-ac').'">', $html);
        $this->assertStringNotContainsString('noindex', $html);
    }

    public function test_other_public_pages_are_indexable(): void
    {
        foreach (['/spareparts', '/booking', '/privacy'] as $path) {
            $html = $this->get($path)->assertOk()->getContent();

            $this->assertStringContainsString('<link rel="canonical" href="'.Seo::url($path).'">', $html, $path);
            $this->assertStringNotContainsString('noindex', $html, $path);
        }
    }

    public function test_pages_that_do_not_opt_in_are_noindex(): void
    {
        foreach (['/login', '/register', '/three'] as $path) {
            $html = $this->get($path)->assertOk()->getContent();

            $this->assertStringContainsString('<meta name="robots" content="noindex">', $html, $path);
            $this->assertStringNotContainsString('rel="canonical"', $html, $path);
        }
    }

    public function test_urls_come_from_app_url_not_the_request_host(): void
    {
        config(['app.url' => 'https://diva.example']);

        $home = $this->get('http://evil.example/')->getContent();
        $sitemap = $this->get('http://evil.example/sitemap.xml')->getContent();
        $robots = $this->get('http://evil.example/robots.txt')->getContent();

        $this->assertStringContainsString('<link rel="canonical" href="https://diva.example">', $home);
        $this->assertStringContainsString('<loc>https://diva.example/spareparts</loc>', $sitemap);
        $this->assertStringContainsString('Sitemap: https://diva.example/sitemap.xml', $robots);

        foreach ([$home, $sitemap, $robots] as $body) {
            $this->assertStringNotContainsString('evil.example', $body);
        }
    }
}
