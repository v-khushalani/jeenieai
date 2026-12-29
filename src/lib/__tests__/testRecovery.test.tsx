import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import TestAttemptPage from '@/pages/TestAttemptPage';

const { rpc, save, upsert } = vi.hoisted(() => ({
  rpc: vi.fn(), save: vi.fn(), upsert: vi.fn(),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'student' }, isAuthenticated: true }) }));
vi.mock('@/contexts/FeatureFlagContext', () => ({ useFeatureFlag: () => false }));
vi.mock('@/components/admin/MathDisplay', () => ({ MathDisplay: ({ text }) => <span>{text}</span> }));
vi.mock('@/components/QuestionReportDialog', () => ({}));
vi.mock('@/services/api', () => ({ testsAPI: { saveTestSessionLegacy: save } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc, from: () => ({ upsert }) } }));
vi.mock('@/components/ui/LoadingScreen', () => ({ default: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  vi.resetAllMocks();
});

function mount() {
  return render(
    <MemoryRouter initialEntries={['/test-attempt']}>
      <Routes>
        <Route path="/test-attempt" element={<TestAttemptPage />} />
        <Route path="/test-results/:id" element={<p>Confirmed result</p>} />
      </Routes>
    </MemoryRouter>
  );
}

it('locks an expired paper during outages and recovers its original answer exactly once after reload', async () => {
  vi.useFakeTimers();
  const startTime = new Date(Date.now() - 59000).toISOString();
  localStorage.setItem('currentTest', JSON.stringify({
    id: 'exam', sessionId: 's1', title: 'Mock', duration: 1, startTime,
    questions: [{ id: 'q', subject: 'Physics', question: 'Question', option_a: 'My answer' }],
  }));
  rpc.mockReturnValue({ abortSignal: async () => ({ data: null, error: { message: 'offline' } }) });
  const first = mount();
  fireEvent.click(screen.getByText('My answer'));
  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(rpc).toHaveBeenCalledTimes(3);
  expect(screen.getByText('Evaluation pending')).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
  expect(upsert).not.toHaveBeenCalled();
  expect(localStorage.getItem('testResults')).toBeNull();
  first.unmount();
  mount();
  expect(screen.queryByText('My answer')).toBeNull();
  rpc.mockReturnValue({ abortSignal: async () => ({
    data: [{ id: 'q', key: { is_correct: true, correct_option: 'A' } }], error: null,
  }) });
  save.mockResolvedValue({ data: { id: 's1' } });
  upsert.mockResolvedValue({ error: null });
  await act(async () => {
    window.dispatchEvent(new Event('online'));
    window.dispatchEvent(new Event('online'));
  });
  expect(screen.getByText('Confirmed result')).toBeTruthy();
  expect(save).toHaveBeenCalledTimes(1);
  expect(upsert).toHaveBeenCalledTimes(1);
  expect(JSON.parse(localStorage.getItem('testResults')!).results[0]).toMatchObject({
    selectedOption: 'A', isCorrect: true,
  });
});
