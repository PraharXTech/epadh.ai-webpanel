import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectProfile } from '@/store/selectors/userSelectors';
import {
  fetchOmrLeaderboard,
  fetchOmrResult,
} from '../services/omrResultService';
import { recordScan } from '../store/omrSlice';
import { summarizeResult } from '../utils/omrResult';

// Loads the graded sheet and its leaderboard, and files the scan in the history list.
// The result is what the student came for, so a leaderboard that fails to load only
// blanks that tab instead of the whole screen.
// Web change from mobile (lint, same behaviour): instead of setting 'loading' at the start of
// every load, the state remembers which load it belongs to (`key`); while that is not the
// current one the hook reports 'loading' and keeps the last result on screen.
export default function useOmrResult(scanId) {
  const dispatch = useDispatch();
  const studentName = useSelector(selectProfile)?.name;
  const [attempt, setAttempt] = useState(0);
  const key = `${scanId}|${studentName ?? ''}|${attempt}`;
  const [state, setState] = useState({
    key: null,
    status: 'loading', // loading | ready | error
    result: null,
    leaderboard: null,
    leaderboardFailed: false,
  });

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      fetchOmrResult({ scanId, studentName }),
      fetchOmrLeaderboard({ scanId, studentName }),
    ]).then(([result, leaderboard]) => {
      if (cancelled) {
        return;
      }
      if (result.status === 'rejected') {
        setState({
          key,
          status: 'error',
          result: null,
          leaderboard: null,
          leaderboardFailed: false,
        });
        return;
      }
      dispatch(recordScan(summarizeResult(result.value)));
      setState({
        key,
        status: 'ready',
        result: result.value,
        leaderboard:
          leaderboard.status === 'fulfilled' ? leaderboard.value : null,
        leaderboardFailed: leaderboard.status === 'rejected',
      });
    });

    return () => {
      cancelled = true;
    };
  }, [key, scanId, studentName, dispatch]);

  const reload = useCallback(() => setAttempt(n => n + 1), []);
  const { key: loadedKey, ...rest } = state;
  return {
    ...rest,
    status: loadedKey === key ? state.status : 'loading',
    reload,
  };
}
