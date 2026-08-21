import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { notificationService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { Bell, CheckCheck, AlertCircle, CheckCircle, Info, AlertTriangle, ExternalLink, TrendingUp } from 'lucide-react';

const notificationIcons = {
  investment_submitted: Info,
  payment_received: CheckCircle,
  payment_approved: CheckCircle,
  investment_approved: CheckCircle,
  investment_rejected: AlertCircle,
  kyc_approved: CheckCircle,
  project_funded: CheckCircle,
  project_started: Info,
  project_completed: CheckCircle,
  return_distributed: TrendingUp,
};

const notificationColors = {
  investment_submitted: 'text-primary-600 bg-primary-50',
  payment_received: 'text-success-600 bg-success-50',
  payment_approved: 'text-success-600 bg-success-50',
  investment_approved: 'text-success-600 bg-success-50',
  investment_rejected: 'text-danger-600 bg-danger-50',
  kyc_approved: 'text-success-600 bg-success-50',
  project_funded: 'text-success-600 bg-success-50',
  project_started: 'text-primary-600 bg-primary-50',
  project_completed: 'text-success-600 bg-success-50',
  return_distributed: 'text-success-600 bg-success-50',
};

export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const queryClient = useQueryClient();
  const { success } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => notificationService.getNotifications({ filter }),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      success('All notifications marked as read');
      queryClient.invalidateQueries(['notifications']);
    },
  });

  const notifications = data?.data?.notifications || [];
  const unreadCount = data?.data?.unreadCount || 0;

  const formatDate = (date) => {
    return new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' }).format(
      new Date(date),
      'day'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-1">
            {unreadCount > 0 ? `You have ${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={() => markAllAsReadMutation.mutate()}>
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
        >
          Unread
        </Button>
        <Button
          variant={filter === 'read' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('read')}
        >
          Read
        </Button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((notification) => {
            const Icon = notificationIcons[notification.type] || Info;
            const colorClass = notificationColors[notification.type] || 'text-gray-600 bg-gray-50';
            return (
              <Card
                key={notification._id}
                className={`${!notification.read ? 'border-l-4 border-l-primary-500' : ''}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-full ${colorClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-2">{formatDate(notification.createdAt)}</p>
                        </div>
                        <div className="flex gap-2">
                          {!notification.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsReadMutation.mutate(notification._id)}
                            >
                              Mark as read
                            </Button>
                          )}
                          {notification.link && (
                            <Button variant="ghost" size="sm" asChild>
                              <a href={notification.link}>
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500">You're all caught up! Check back later for updates.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
