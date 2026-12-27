<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Trusted Proxies
    |--------------------------------------------------------------------------
    |
    | IP addresses or ranges (comma-separated) of the proxies in front of this
    | app. Laravel's TrustProxies middleware reads this. Only these may tell the
    | app the visitor's IP address and that the visitor uses https. Which headers
    | are believed is set in bootstrap/app.php. Empty means trust no proxy.
    |
    */

    'proxies' => env('TRUSTED_PROXIES') ?: null,

];
