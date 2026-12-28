<?php

use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Outside local and tests, reject any Host other than APP_URL's (and its subdomains).
        // Laravel reads app.url when the request arrives, so config is available by then.
        $middleware->trustHosts();

        // The proxies themselves come from config/trustedproxy.php, because env() is empty here once
        // the config is cached. Never add the forwarded host or prefix: they would end up in URLs.
        $middleware->trustProxies(headers: Request::HEADER_X_FORWARDED_FOR
            | Request::HEADER_X_FORWARDED_PORT
            | Request::HEADER_X_FORWARDED_PROTO);

        // A new password logs out every other session, such as one of whoever used the address before its owner.
        $middleware->authenticateSessions();

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => EnsureRole::class,
        ]);

        // Pages with customer data: the browser keeps them encrypted, and logging out throws the key away.
        $middleware->group('private', ['inertia.encrypt', 'cache.headers:no_store']);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
