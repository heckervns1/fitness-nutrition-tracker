'use client';
/* eslint-disable @next/next/no-img-element -- anh private can cookie admin cua nguoi xem nen k dung image optimizer dc. */

import type { ExerciseRequestDto, ExerciseRequestStatus, PublicUser } from '@fittrack/shared';
import { FormEvent, useCallback, useEffect, useState } from 'react';

const statusLabels: Record<ExerciseRequestStatus, string> = {
  PENDING: 'Chờ xem',
  REVIEWING: 'Đang nghiên cứu',
  NEEDS_INFO: 'Cần bổ sung',
  APPROVED: 'Chấp nhận',
  REJECTED: 'Từ chối',
};

const statusOptions = Object.keys(statusLabels) as ExerciseRequestStatus[];

async function jsonRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { credentials: 'include', ...init });
  const body = await response.json().catch(() => null) as { error?: string } | null;
  if (!response.ok) throw new Error(body?.error ?? 'Yêu cầu không thành công.');
  return body as T;
}

export default function ExerciseRequestAdminPage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [requests, setRequests] = useState<ExerciseRequestDto[]>([]);
  const [filter, setFilter] = useState<ExerciseRequestStatus | 'ALL'>('ALL');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadRequests = useCallback(async (nextFilter: ExerciseRequestStatus | 'ALL' = 'ALL') => {
    const query = nextFilter === 'ALL' ? '' : `?status=${nextFilter}`;
    const result = await jsonRequest<{ requests: ExerciseRequestDto[] }>(`/api/admin/exercise-requests${query}`);
    setRequests(result.requests);
    setDraftNotes(Object.fromEntries(result.requests.map((item) => [item.id, item.adminNotes ?? ''])));
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const auth = await jsonRequest<{ user: PublicUser }>('/api/auth/me');
        setUser(auth.user);
        if (auth.user.role === 'ADMIN') await loadRequests();
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadRequests]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('Đang đăng nhập…');
    try {
      const auth = await jsonRequest<{ user: PublicUser }>('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Client-Platform': 'web' },
        body: JSON.stringify({ email, password }),
      });
      setUser(auth.user);
      if (auth.user.role === 'ADMIN') await loadRequests();
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể đăng nhập.');
    }
  };

  const changeFilter = async (next: ExerciseRequestStatus | 'ALL') => {
    setFilter(next);
    setLoading(true);
    try { await loadRequests(next); } catch (error) { setMessage(error instanceof Error ? error.message : 'Không thể tải hàng chờ.'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (item: ExerciseRequestDto, status: ExerciseRequestStatus) => {
    setMessage(`Đang lưu “${item.exerciseName}”…`);
    try {
      const result = await jsonRequest<{ request: ExerciseRequestDto }>(`/api/admin/exercise-requests/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes: draftNotes[item.id] }),
      });
      setRequests((current) => filter !== 'ALL' && result.request.status !== filter
        ? current.filter((candidate) => candidate.id !== item.id)
        : current.map((candidate) => candidate.id === item.id ? result.request : candidate));
      setMessage('Đã cập nhật trạng thái.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Không thể cập nhật.');
    }
  };

  if (loading) return <main className="min-h-screen bg-[#f5f7f2] p-8 text-[#17231b]">Đang tải…</main>;
  if (!user) return <main className="flex min-h-screen items-center justify-center bg-[#f5f7f2] p-6"><form onSubmit={signIn} className="w-full max-w-md space-y-5 rounded-3xl border border-[#dce4d6] bg-white p-8 shadow-sm"><p className="text-xs font-black tracking-[.18em] text-[#287a4b]">FITTRACK VN · QUẢN TRỊ</p><h1 className="text-3xl font-black">Hàng chờ bài tập</h1><label className="block text-sm font-bold">Email<input className="mt-2 w-full rounded-xl border border-[#cad7cc] p-3 font-normal" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label className="block text-sm font-bold">Mật khẩu<input className="mt-2 w-full rounded-xl border border-[#cad7cc] p-3 font-normal" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button className="w-full rounded-xl bg-[#287a4b] p-3 font-black text-white" type="submit">Đăng nhập</button>{message ? <p className="text-sm text-[#8a3d34]">{message}</p> : null}</form></main>;
  if (user.role !== 'ADMIN') return <main className="min-h-screen bg-[#f5f7f2] p-8"><div className="mx-auto max-w-xl rounded-3xl border border-[#ebc8c3] bg-white p-8"><h1 className="text-2xl font-black">Không có quyền truy cập</h1><p className="mt-3 text-[#58645c]">Tài khoản {user.email} không phải quản trị viên.</p></div></main>;

  return <main className="min-h-screen bg-[#f5f7f2] px-5 py-10 text-[#17231b]"><div className="mx-auto max-w-6xl"><p className="text-xs font-black tracking-[.18em] text-[#287a4b]">FITTRACK VN · QUẢN TRỊ</p><div className="mt-3 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-4xl font-black">Đề xuất bài tập</h1><p className="mt-2 max-w-2xl text-[#58645c]">Ảnh và video là dữ liệu tham khảo. “Chấp nhận” chỉ đưa đề xuất qua bước sàng lọc; bài chưa tự động xuất hiện trong lịch tập.</p></div><p className="text-sm text-[#58645c]">{user.email}</p></div><div className="mt-7 flex flex-wrap gap-2"><button onClick={() => void changeFilter('ALL')} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === 'ALL' ? 'bg-[#287a4b] text-white' : 'border border-[#cad7cc] bg-white'}`}>Tất cả</button>{statusOptions.map((status) => <button key={status} onClick={() => void changeFilter(status)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter === status ? 'bg-[#287a4b] text-white' : 'border border-[#cad7cc] bg-white'}`}>{statusLabels[status]}</button>)}</div>{message ? <p className="mt-4 rounded-xl bg-[#eef6ef] p-3 text-sm font-bold text-[#2d4735]">{message}</p> : null}<div className="mt-6 grid gap-5">{requests.length === 0 ? <div className="rounded-3xl border border-[#dce4d6] bg-white p-8 text-[#58645c]">Chưa có đề xuất trong bộ lọc này.</div> : requests.map((item) => <article key={item.id} className="grid gap-5 rounded-3xl border border-[#dce4d6] bg-white p-5 shadow-sm md:grid-cols-[260px_1fr]"><div>{item.hasPhoto ? <img className="h-56 w-full rounded-2xl bg-[#eef6ef] object-contain" src={`/api/admin/exercise-request-photos/${item.id}`} alt={`Ảnh do người dùng gửi cho ${item.exerciseName}`} /> : <div className="flex h-56 items-center justify-center rounded-2xl bg-[#eef1ed] text-sm font-bold text-[#718077]">Không có ảnh máy</div>}</div><div><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black tracking-wider text-[#287a4b]">{statusLabels[item.status]}</p><h2 className="mt-1 text-2xl font-black">{item.exerciseName}</h2><p className="mt-1 text-sm text-[#58645c]">Gửi bởi {item.submitter?.email} · {new Date(item.submittedAt).toLocaleString('vi-VN')}</p></div><code className="text-xs text-[#718077]">{item.id.slice(0, 8)}</code></div><dl className="mt-4 grid gap-2 text-sm"><div><dt className="inline font-bold">Máy/dụng cụ: </dt><dd className="inline text-[#58645c]">{item.machineName || 'Không ghi'}</dd></div><div><dt className="inline font-bold">Ghi chú: </dt><dd className="whitespace-pre-wrap text-[#58645c]">{item.notes || 'Không có'}</dd></div>{item.videoUrl ? <div><dt className="inline font-bold">Video: </dt><dd className="inline"><a className="font-bold text-[#287a4b] underline" href={item.videoUrl} target="_blank" rel="noreferrer">Mở liên kết bên ngoài</a></dd></div> : null}</dl><label className="mt-5 block text-sm font-bold">Ghi chú nghiên cứu<textarea className="mt-2 min-h-24 w-full rounded-xl border border-[#cad7cc] p-3 font-normal" value={draftNotes[item.id] ?? ''} onChange={(event) => setDraftNotes((current) => ({ ...current, [item.id]: event.target.value }))} maxLength={2000} /></label><div className="mt-4 flex flex-wrap gap-2">{statusOptions.map((status) => <button key={status} onClick={() => void updateStatus(item, status)} className={`rounded-xl px-3 py-2 text-sm font-bold ${item.status === status ? 'bg-[#dfeee2] text-[#1d643b]' : 'border border-[#cad7cc]'}`}>{statusLabels[status]}</button>)}</div></div></article>)}</div></div></main>;
}
