<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\ForgotPasswordMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ForgotPasswordController extends Controller
{
    public function sendResetLink(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            $consumer = \App\Modules\Consumer\Models\Consumer::where('email', $validated['email'])->first();
            if (!$consumer) {
                return $this->error('The selected email is invalid', 422);
            }
            try {
                $user = User::create([
                    'name'     => $consumer->name,
                    'email'    => $consumer->email,
                    'phone'    => $consumer->phone,
                    'password' => \Illuminate\Support\Facades\Hash::make(\Illuminate\Support\Str::random(40)),
                    'role'     => 'citizen',
                ]);
            } catch (\Illuminate\Database\QueryException $e) {
                if (str_contains($e->getMessage(), 'Duplicate entry')) {
                    $user = User::where('email', $validated['email'])->first();
                    if (!$user) {
                        return $this->error('Could not create user account', 500);
                    }
                } else {
                    throw $e;
                }
            }
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['email' => $user->email, 'token' => Hash::make($token), 'created_at' => now()],
        );

        Mail::to($user->email)->queue(new ForgotPasswordMail($user, $token));

        return $this->success(null, 'Password reset link has been sent to your email');
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|max:128|confirmed|regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/',
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $validated['email'])
            ->first();

        if (!$record || !Hash::check($validated['token'], $record->token)) {
            return $this->error('Invalid or expired reset token', 400);
        }

        if (now()->diffInMinutes($record->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();
            return $this->error('Reset token has expired', 400);
        }

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            $consumer = \App\Modules\Consumer\Models\Consumer::where('email', $validated['email'])->first();
            if (!$consumer) {
                return $this->error('The account associated with this email no longer exists', 404);
            }
            $user = User::create([
                'name'     => $consumer->name,
                'email'    => $consumer->email,
                'phone'    => $consumer->phone,
                'password' => \Illuminate\Support\Facades\Hash::make(\Illuminate\Support\Str::random(40)),
                'role'     => 'citizen',
            ]);
        }

        $user->update(['password' => Hash::make($validated['password'])]);

        DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();

        return $this->success(['redirect' => $this->loginRouteForRole($user->role ?? 'citizen')], 'Password has been reset successfully');
    }

    public function verifyToken(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $validated['email'])
            ->first();

        if (!$record || !Hash::check($validated['token'], $record->token)) {
            return $this->error('Invalid or expired reset token', 400);
        }

        if (now()->diffInMinutes($record->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();
            return $this->error('Reset token has expired', 400);
        }

        return $this->success(null, 'Token is valid');
    }

    private function loginRouteForRole(string $role): string
    {
        return match ($role) {
            'super_admin' => '/super-admin/login',
            'admin', 'billing_staff', 'technician', 'accountant' => '/admin/login',
            'meter_reader' => '/meter-reader/login',
            default => '/consumer/login',
        };
    }
}
