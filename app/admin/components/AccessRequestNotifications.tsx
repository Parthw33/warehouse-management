'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Check, X, Clock, User, AlertCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AccessRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string | null;
  status: string;
  requestedAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  message: string | null;
  isExistingUser?: boolean;
  currentRole?: string;
}

interface AccessRequestNotificationsProps {
  readonly onRequestProcessed?: () => void;
}

export default function AccessRequestNotifications({
  onRequestProcessed,
}: AccessRequestNotificationsProps) {
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/access-request');
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching access requests:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    // Poll for new requests every 30 seconds
    const interval = setInterval(fetchRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleProcess = async (requestId: string, action: 'approve' | 'reject') => {
    if (action === 'approve' && !selectedRole[requestId]) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a role before approving',
      });
      return;
    }

    setProcessingId(requestId);

    try {
      const response = await fetch('/api/access-request', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId,
          action,
          newRole: selectedRole[requestId] || 'viewer',
        }),
      });

      if (response.ok) {
        const request = requests.find((req) => req.id === requestId);

        let description = '';
        if (action === 'approve') {
          const actionType = request?.isExistingUser ? 'Role changed' : 'Access granted';
          description = `${actionType} for ${request?.userEmail || 'user'} to ${selectedRole[requestId]}`;
        } else {
          description = `Access request rejected for ${request?.userEmail || 'user'}`;
        }

        toast({
          title: 'Success',
          description,
        });
        // Remove the request from the list
        setRequests(requests.filter((req) => req.id !== requestId));

        // Trigger parent component refresh
        if (onRequestProcessed) {
          onRequestProcessed();
        }
      } else {
        const data = await response.json();
        toast({
          variant: 'destructive',
          title: 'Error',
          description: data.error || 'Failed to process request',
        });
      }
    } catch (error) {
      console.error('Error processing access request:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred',
      });
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Access Requests
          </CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (requests.length === 0) {
    return null; // Don't show the card if there are no requests
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-600" />
          Access Requests
          <Badge variant="destructive" className="ml-2">
            {requests.length} pending
          </Badge>
        </CardTitle>
        <CardDescription>Users requesting access to the dashboard</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="flex flex-col lg:flex-row items-start lg:items-start gap-4 p-4 border rounded-lg bg-blue-50/50 hover:bg-blue-50 transition-colors"
            >
              {/* User Information Section */}
              <div className="flex-1 w-full space-y-3">
                {/* User Name */}
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <p className="font-medium text-base">{request.userName || request.userEmail}</p>
                </div>

                {/* Email */}
                <p className="text-sm text-muted-foreground pl-6">{request.userEmail}</p>

                {/* Existing User Alert */}
                {request.isExistingUser && request.currentRole && (
                  <Alert className="py-2 bg-amber-50/50 border-amber-200">
                    <AlertDescription className="flex items-center gap-1 text-xs">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <span>
                        User already exists with role:{' '}
                        <span className="font-semibold">{request.currentRole}</span>. This is a role
                        change request.
                      </span>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Request Time */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground pl-6">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  <span>Requested {new Date(request.requestedAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Actions Section */}
              <div className="flex flex-col sm:flex-row items-stretch gap-2 w-full lg:w-auto lg:min-w-[340px]">
                {/* Role Select */}
                <Select
                  value={selectedRole[request.id] || ''}
                  onValueChange={(value) =>
                    setSelectedRole({ ...selectedRole, [request.id]: value })
                  }
                >
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>

                {/* Action Buttons */}
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button
                    size="sm"
                    onClick={() => handleProcess(request.id, 'approve')}
                    disabled={processingId === request.id}
                    className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none min-w-[90px]"
                  >
                    <Check className="h-4 w-4 mr-1.5" />
                    Approve
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleProcess(request.id, 'reject')}
                    disabled={processingId === request.id}
                    className="flex-1 sm:flex-none min-w-[90px]"
                  >
                    <X className="h-4 w-4 mr-1.5" />
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
