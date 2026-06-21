<?php

namespace App\Http\Controllers\Notification;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $query = Notification::query();

        if ($request->user()) {
            $query->forUser($request->user()->id);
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
        Notification::forUser($request->user()->id)->unread()->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return $this->success(null, 'All notifications marked as read');
    }

    public function unreadCount(Request $request)
    {
        $count = Notification::forUser($request->user()->id)->unread()->count();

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
