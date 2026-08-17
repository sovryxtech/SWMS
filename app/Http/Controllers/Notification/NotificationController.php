<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = Notification::query();

        $this->scopeOrg($query, $request);

        if ($request->user()) {
            $query->where(function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);

                // Also fetch notifications for the consumer profile linked to this user
                $consumer = Consumer::where('email', $request->user()->email)
                    ->orWhere('phone', $request->user()->phone)
                    ->first();
                if ($consumer) {
                    $q->orWhere('consumer_id', $consumer->id);
                }
            });
        }

        if ($request->filled('consumer_id')) {
            $query->forConsumer($request->consumer_id);
        }

        if ($request->boolean('unread_only')) {
            $query->unread();
        }

        $notifications = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return $this->paginatedSuccess($notifications);
    }

    public function markAsRead(Notification $notification)
    {
        $notification->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $this->success($notification, 'Notification marked as read');
    }

    public function markAllAsRead(Request $request)
    {
        $user = $request->user();
        $consumer = Consumer::where('email', $user->email)
            ->orWhere('phone', $user->phone)
            ->first();
        $consumerId = $consumer?->id;

        Notification::where(function ($q) use ($request, $consumerId) {
            $q->where('user_id', $request->user()->id);
            if ($consumerId) {
                $q->orWhere('consumer_id', $consumerId);
            }
        })->unread()->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $this->success(null, 'All notifications marked as read');
    }

    public function unreadCount(Request $request)
    {
        $user = $request->user();
        $consumer = Consumer::where('email', $user->email)
            ->orWhere('phone', $user->phone)
            ->first();
        $consumerId = $consumer?->id;

        $count = Notification::where(function ($q) use ($request, $consumerId) {
            $q->where('user_id', $request->user()->id);
            if ($consumerId) {
                $q->orWhere('consumer_id', $consumerId);
            }
        })->unread()->count();

        return $this->success(['count' => $count]);
    }

    public function destroy(Notification $notification)
    {
        $notification->delete();

        return $this->success(null, 'Notification deleted');
    }

    public function store(array $data)
    {
        return Notification::create($data);
    }

    public static function sendToUser(int $userId, string $type, string $subject, string $message, ?array $data = null): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'channel' => 'in_app',
            'subject' => $subject,
            'message' => $message,
            'data' => $data,
            'sent_at' => now(),
        ]);
    }

    public static function sendToConsumer(int $consumerId, string $type, string $subject, string $message, ?array $data = null): Notification
    {
        return Notification::create([
            'consumer_id' => $consumerId,
            'type' => $type,
            'channel' => 'in_app',
            'subject' => $subject,
            'message' => $message,
            'data' => $data,
            'sent_at' => now(),
        ]);
    }
}
