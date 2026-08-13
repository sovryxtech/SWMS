<?php

namespace App\Modules\Auth\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\Requests\LoginRequest;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Auth\Requests\TwoFactorRequest;
use App\Modules\Auth\Resources\UserResource;
use App\Support\Totp;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->error('Invalid credentials', 401);
        }

        if (!$user->is_active) {
            return $this->error('Account is deactivated', 403);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return $this->success([
            'user' => new UserResource($user),
            'token' => $token,
        ], 'Login successful');
    }

    public function register(RegisterRequest $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'citizen',
        ]);

        $token = $user->createToken('auth-token')->plainTextToken;

        return $this->success([
            'user' => new UserResource($user),
            'token' => $token,
        ], 'Registration successful', 201);
    }

    public function profile(Request $request)
    {
        $user = $request->user();
        $user->makeVisible('email');

        return $this->success([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'is_active' => $user->is_active,
            'organization_id' => $user->organization_id,
            'created_at' => $user->created_at,
            'profile_photo' => $user->profile_photo,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->success(null, 'Logged out successfully');
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|max:255',
            'phone' => 'sometimes|string|regex:/^[0-9]{10}$/|max:20',
            'current_password' => 'required_with:password|string',
            'password' => 'sometimes|string|min:8|max:128|confirmed|regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/',
        ]);

        // Reject masked emails (e.g. si************@gmail.com)
        if (isset($validated['email']) && preg_match('/\*{2,}/', $validated['email'])) {
            return $this->error('Invalid email address.', 422);
        }

        if ($request->hasFile('profile_photo')) {
            $user->profile_photo_path = $request->file('profile_photo')->store('employee-photos', 'public');
        }

        if (isset($validated['password'])) {
            if (!Hash::check($validated['current_password'], $user->password)) {
                return $this->error('Current password is incorrect', 422);
            }
            $validated['password'] = Hash::make($validated['password']);
        }

        $user->update($validated);
        $user->save();

        $user->makeVisible('email');

        return $this->success([
            'id' => $user->fresh()->id,
            'name' => $user->fresh()->name,
            'email' => $user->fresh()->email,
            'phone' => $user->fresh()->phone,
            'role' => $user->fresh()->role,
            'is_active' => $user->fresh()->is_active,
            'organization_id' => $user->fresh()->organization_id,
            'created_at' => $user->fresh()->created_at,
            'profile_photo' => $user->fresh()->profile_photo,
        ], 'Profile updated');
    }

    /**
     * Current 2FA state for the authenticated user.
     */
    public function twoFactorStatus(Request $request)
    {
        $user = $request->user();

        return $this->success([
            'enabled' => (bool) $user->two_factor_enabled,
            'confirmed_at' => $user->two_factor_confirmed_at?->toIso8601String(),
        ]);
    }

    /**
     * Generate a fresh secret + otpauth URI so the user can enroll an authenticator app.
     * A new secret invalidates any previous enrollment.
     */
    public function twoFactorSetup(Request $request)
    {
        $user = $request->user();
        $secret = Totp::generateSecret();
        $user->two_factor_secret = $secret;
        $user->two_factor_enabled = false;
        $user->two_factor_confirmed_at = null;
        $user->save();

        return $this->success([
            'secret' => $secret,
            'otpauth_url' => Totp::otpAuthUri($secret, $user->email ?: $user->name),
        ]);
    }

    /**
     * Verify the submitted TOTP code and enable 2FA.
     */
    public function twoFactorEnable(TwoFactorRequest $request)
    {
        $user = $request->user();

        if (!$user->two_factor_secret) {
            return $this->error('No 2FA enrollment in progress. Call the setup endpoint first.', 422);
        }

        if (!Totp::verify($user->two_factor_secret, $request->code)) {
            return $this->error('The verification code is invalid or expired.', 422);
        }

        $user->two_factor_enabled = true;
        $user->two_factor_confirmed_at = now();
        $user->save();

        return $this->success([
            'enabled' => true,
            'confirmed_at' => $user->two_factor_confirmed_at->toIso8601String(),
        ], 'Two-factor authentication enabled');
    }

    /**
     * Verify the submitted TOTP code (or recovery fallback) and disable 2FA.
     */
    public function twoFactorDisable(TwoFactorRequest $request)
    {
        $user = $request->user();

        if (!$user->two_factor_enabled || !$user->two_factor_secret) {
            return $this->error('Two-factor authentication is not enabled.', 422);
        }

        if (!Totp::verify($user->two_factor_secret, $request->code)) {
            return $this->error('The verification code is invalid or expired.', 422);
        }

        $user->two_factor_enabled = false;
        $user->two_factor_confirmed_at = null;
        $user->two_factor_secret = null;
        $user->save();

        return $this->success(['enabled' => false], 'Two-factor authentication disabled');
    }
}
