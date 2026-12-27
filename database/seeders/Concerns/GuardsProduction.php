<?php

namespace Database\Seeders\Concerns;

/**
 * Keeps demo data, and above all accounts with a known password, off real servers.
 */
trait GuardsProduction
{
    /** Allow-list, so an unset or unusual APP_ENV counts as a real server. */
    protected function isRealServer(): bool
    {
        return ! app()->environment(['local', 'testing']);
    }

    protected function skipDemoData(): bool
    {
        if (! $this->isRealServer()) {
            return false;
        }

        if (isset($this->command)) {
            $this->command->warn(class_basename($this).' skipped: demo data is only created when APP_ENV is local or testing.');
        }

        return true;
    }

    /**
     * On a real server, starter content only fills an empty table, so seeding
     * again never overwrites or duplicates what the workshop has edited.
     *
     * @param  class-string  $model
     */
    protected function skipExistingContent(string $model): bool
    {
        return $this->isRealServer() && $model::withTrashed()->exists();
    }
}
