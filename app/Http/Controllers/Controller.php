<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;

abstract class Controller
{
    /**
     * Call before validating. Login and "forgot password" look up the lowercase address,
     * so an account stored with capitals could not be found on PostgreSQL.
     */
    protected function lowercaseEmail(Request $request, string $field = 'email'): void
    {
        if (is_string($request->input($field))) {
            $request->merge([$field => Str::lower($request->input($field))]);
        }
    }
}
