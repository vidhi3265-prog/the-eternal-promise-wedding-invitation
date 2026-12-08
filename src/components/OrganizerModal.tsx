import { useCallback, useEffect, useState } from 'react';
import { Button, Form, Input, Modal, Popconfirm, Select, Table, Tabs } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Check,
  Copy,
  Download,
  Lock,
  LogOut,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  AdminStatusResponse,
  RsvpRecord,
  RsvpStats,
  WeddingProfileConfig,
} from '../types/wedding';

interface OrganizerModalProps {
  open: boolean;
  profile: WeddingProfileConfig;
  onProfileUpdated: (next: WeddingProfileConfig) => void;
  onClose: () => void;
}

export function OrganizerModal({
  open,
  profile,
  onProfileUpdated,
  onClose,
}: OrganizerModalProps) {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [stats, setStats] = useState<RsvpStats | null>(null);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [search, setSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState<string>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');

  const [customGuest, setCustomGuest] = useState('Patel Family');
  const [copiedLink, setCopiedLink] = useState(false);

  const [settingsForm] = Form.useForm<WeddingProfileConfig>();
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatus(data);
      }
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const fetchRsvps = useCallback(
    async (activeToken: string) => {
      setLoadingRsvps(true);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (attendanceFilter !== 'all') params.set('attendance', attendanceFilter);
        if (eventFilter !== 'all') params.set('event', eventFilter);

        const res = await fetch(`/api/admin/rsvps?${params.toString()}`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setAuthError('Your organizer session expired. Please sign in again.');
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { rsvps: RsvpRecord[]; stats: RsvpStats };
          setRsvps(data.rsvps);
          setStats(data.stats);
        }
      } finally {
        setLoadingRsvps(false);
      }
    },
    [search, attendanceFilter, eventFilter],
  );

  useEffect(() => {
    if (open && !token) {
      void loadStatus();
    }
  }, [open, token, loadStatus]);

  useEffect(() => {
    if (open && token) {
      void fetchRsvps(token);
      settingsForm.setFieldsValue(profile);
    }
  }, [open, token, fetchRsvps, settingsForm, profile]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = passcodeInput.trim();
    if (!trimmed) {
      setAuthError('Please enter a passcode.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = status?.configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setToken(data.token);
      await loadStatus();
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleDeleteRsvp = async (id: number) => {
    if (!token) return;
    const res = await fetch(`/api/admin/rsvps/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await fetchRsvps(token);
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/rsvps/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eternal-promise-rsvps.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = async (values: WeddingProfileConfig) => {
    if (!token) return;
    setSettingsFeedback(null);
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/wedding', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { settings?: WeddingProfileConfig; error?: string };
      if (!res.ok || !data.settings) {
        setSettingsFeedback(data.error || 'Could not save wedding details.');
        return;
      }
      onProfileUpdated(data.settings);
      setSettingsFeedback('Saved! Your invitation has been updated.');
    } catch {
      setSettingsFeedback('Network error while saving settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?guest=${encodeURIComponent(customGuest.trim() || 'Guest')}`
      : '';

  const handleCopyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const columns: ColumnsType<RsvpRecord> = [
    {
      title: 'Guest / Family',
      dataIndex: 'guestName',
      key: 'guestName',
      render: (name: string, record) => (
        <div>
          <p className="font-medium text-[#1C1917]">{name}</p>
          <p className="text-xs text-[#78716C]">{record.contact}</p>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'attending',
      key: 'attending',
      render: (attending: boolean) => (
        <span className={attending ? 'font-medium text-[#8F6B24]' : 'text-[#78716C]'}>
          {attending ? 'Attending' : 'Unable'}
        </span>
      ),
    },
    {
      title: 'Guests',
      dataIndex: 'guestsCount',
      key: 'guestsCount',
      align: 'right',
      render: (count: number) => <span className="tabular-nums">{count}</span>,
    },
    {
      title: 'Functions',
      dataIndex: 'events',
      key: 'events',
      render: (events: string[]) =>
        events.length > 0 ? (
          <span className="text-xs capitalize text-[#44403C]">{events.join(' · ')}</span>
        ) : (
          <span className="text-xs text-[#A8A29E]">—</span>
        ),
    },
    {
      title: 'Notes & Wishes',
      key: 'notes',
      render: (_, record) => (
        <div className="max-w-xs text-xs text-[#57534E]">
          {record.dietaryNotes && <p>Dietary: {record.dietaryNotes}</p>}
          {record.message && <p className="italic">“{record.message}”</p>}
          {!record.dietaryNotes && !record.message && <span className="text-[#A8A29E]">—</span>}
        </div>
      ),
    },
    {
      title: '',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <Popconfirm
          title="Remove this RSVP entry?"
          okText="Remove"
          cancelText="Cancel"
          onConfirm={() => void handleDeleteRsvp(record.id)}
        >
          <Button
            type="text"
            size="small"
            aria-label={`Delete RSVP for ${record.guestName}`}
            className="text-[#78716C] hover:text-[#7F1D1D]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={940}
      title={
        <div className="flex items-center justify-between pr-8">
          <span className="font-editorial text-2xl font-medium text-[#1C1917]">
            Wedding Organizer Portal
          </span>
          {token && (
            <Button
              size="small"
              onClick={() => setToken(null)}
              className="flex items-center gap-1.5 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          )}
        </div>
      }
      centered
    >
      {!token ? (
        <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md space-y-4 py-6">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#8F6B24]">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {statusLoading
                ? 'Checking Organizer Access...'
                : status?.configured
                  ? 'Organizer Sign In'
                  : 'First-Time Organizer Passcode Setup'}
            </span>
          </div>

          <p className="text-sm text-[#57534E]">
            {status?.configured
              ? 'Enter your organizer passcode to manage RSVPs, customize couple details, or export guest lists.'
              : 'Create an organizer passcode (minimum 6 characters) to protect the guest RSVP list and wedding editor.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="rounded-md border border-[#D9B8B8] bg-[#FDF6F6] px-3 py-2 text-xs text-[#7F1D1D]"
            >
              {authError}
            </div>
          )}

          <Input.Password
            size="large"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            placeholder={
              status?.configured
                ? 'Enter organizer passcode'
                : 'Choose organizer passcode (min 6 characters)'
            }
          />

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={authSubmitting}
            className="w-full font-medium"
          >
            {status?.configured ? 'Unlock Organizer Portal' : 'Set Passcode & Continue'}
          </Button>
        </form>
      ) : (
        <Tabs
          defaultActiveKey="rsvps"
          items={[
            {
              key: 'rsvps',
              label: 'Guest RSVPs & Invite Links',
              children: (
                <div className="space-y-5 pt-2">
                  {stats && (
                    <div className="grid grid-cols-2 gap-4 border-y border-[#E6DFD1] py-4 sm:grid-cols-4">
                      <div>
                        <p className="text-xs text-[#78716C]">Total Responses</p>
                        <p className="mt-0.5 font-editorial text-2xl font-medium text-[#1C1917] tabular-nums">
                          {stats.totalResponses}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#78716C]">Confirmed Guests</p>
                        <p className="mt-0.5 font-editorial text-2xl font-medium text-[#8F6B24] tabular-nums">
                          {stats.totalConfirmedGuests}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#78716C]">Church Ceremony</p>
                        <p className="mt-0.5 font-editorial text-2xl font-medium text-[#1C1917] tabular-nums">
                          {stats.ceremonyGuests}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#78716C]">Reception Banquet</p>
                        <p className="mt-0.5 font-editorial text-2xl font-medium text-[#1C1917] tabular-nums">
                          {stats.receptionGuests}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="rounded-lg border border-[#E6DFD1] bg-[#FFFFFF] p-4">
                    <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6B24]">
                      Personalized Invitation Link Generator
                    </p>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <Input
                        value={customGuest}
                        onChange={(e) => setCustomGuest(e.target.value)}
                        placeholder="Guest or family name (e.g., Patel Family)"
                        className="sm:max-w-xs"
                      />
                      <Input value={inviteUrl} readOnly className="flex-1 text-xs text-[#57534E]" />
                      <Button
                        onClick={() => void handleCopyInvite()}
                        className="flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {copiedLink ? (
                          <Check className="h-3.5 w-3.5 text-[#8F6B24]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <Input
                        prefix={<Search className="h-3.5 w-3.5 text-[#78716C]" />}
                        placeholder="Search guest or contact..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full sm:w-56"
                        allowClear
                      />
                      <Select
                        value={attendanceFilter}
                        onChange={setAttendanceFilter}
                        className="w-36"
                        options={[
                          { value: 'all', label: 'All Responses' },
                          { value: 'attending', label: 'Attending' },
                          { value: 'declined', label: 'Unable to Attend' },
                        ]}
                      />
                      <Select
                        value={eventFilter}
                        onChange={setEventFilter}
                        className="w-36"
                        options={[
                          { value: 'all', label: 'All Events' },
                          { value: 'ceremony', label: 'Ceremony' },
                          { value: 'reception', label: 'Reception' },
                        ]}
                      />
                    </div>

                    <Button
                      type="primary"
                      onClick={() => void handleExportCsv()}
                      className="flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </Button>
                  </div>

                  <Table<RsvpRecord>
                    rowKey="id"
                    columns={columns}
                    dataSource={rsvps}
                    loading={loadingRsvps}
                    pagination={{ pageSize: 6, hideOnSinglePage: true }}
                    locale={{ emptyText: 'No guest RSVPs recorded yet.' }}
                    scroll={{ x: 640 }}
                    size="small"
                  />
                </div>
              ),
            },
            {
              key: 'customize',
              label: 'Customize Couple & Venue',
              children: (
                <Form<WeddingProfileConfig>
                  form={settingsForm}
                  layout="vertical"
                  onFinish={handleSaveSettings}
                  initialValues={profile}
                  className="pt-2"
                  requiredMark={false}
                >
                  {settingsFeedback && (
                    <div className="mb-4 rounded-md border border-[#D8C9AA] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#8F6B24]">
                      {settingsFeedback}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                    <Form.Item name="brideFullName" label="Bride Full Name" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="brideParents" label="Bride Parents" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="groomFullName" label="Groom Full Name" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="groomParents" label="Groom Parents" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="weddingDateDisplay" label="Wedding Date" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="rsvpDeadline" label="RSVP Deadline" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="ceremonyVenue" label="Church / Ceremony Venue" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="ceremonyTime" label="Ceremony Time" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="ceremonyAddress" label="Ceremony Address" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="receptionVenue" label="Reception Venue" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="receptionTime" label="Reception Time" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="receptionAddress" label="Reception Address" rules={[{ required: true, min: 2 }]}>
                      <Input />
                    </Form.Item>
                  </div>

                  <div className="flex justify-end border-t border-[#E6DFD1] pt-4">
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={savingSettings}
                      className="flex items-center gap-1.5"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Wedding Details</span>
                    </Button>
                  </div>
                </Form>
              ),
            },
          ]}
        />
      )}
    </Modal>
  );
}
