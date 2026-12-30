import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ScreenHeader from '@/components/common/ScreenHeader';
import ScreenLoader from '@/components/common/ScreenLoader';
import Button from '@/components/ui/Button';
import Tabs, { TabPanel } from '@/components/ui/Tabs';
import { PATHS } from '@/routes/routePaths';
import AnswerReview from '../components/AnswerReview';
import LeaderboardList from '../components/LeaderboardList';
import ResultStats from '../components/ResultStats';
import ScoreHero from '../components/ScoreHero';
import useOmrResult from '../hooks/useOmrResult';

const TABS = [
  { id: 'result', label: 'Result' },
  { id: 'leaderboard', label: 'Leaderboard' },
];

const Message = ({ text, actionLabel, onAction }) => (
  <div className="flex flex-col items-center px-8 pt-16 text-center">
    <p className="text-sm text-slate-500">{text}</p>
    {actionLabel ? (
      <Button className="mt-4" onClick={onAction}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);

// What the student sees right after an OMR sheet is scanned (mobile plan.md 5.12): the score
// and where it came from, then a leaderboard for the same answer key. The scan id is in the
// URL, so the page can be reloaded or opened again from History.
export default function OmrResultPage() {
  const { scanId } = useParams();
  const [tab, setTab] = useState('result');
  const { status, result, leaderboard, leaderboardFailed, reload } =
    useOmrResult(scanId);

  const ready = scanId && status === 'ready';

  let body;
  if (!scanId) {
    body = <Message text="There is no scan to show." />;
  } else if (status === 'loading') {
    body = <ScreenLoader />;
  } else if (status === 'error') {
    body = (
      <Message
        text="Couldn't load your result. Please check your connection and try again."
        actionLabel="Try again"
        onAction={reload}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <ScreenHeader
        title="OMR Result"
        subtitle={result?.testName ?? 'Your scanned answer sheet'}
      />

      {ready ? (
        <div className="px-4">
          <Tabs
            id="omr-result"
            label="Result view"
            variant="pill"
            items={TABS}
            value={tab}
            onChange={setTab}
            className="mb-3"
          />
          <TabPanel tabsId="omr-result" id="result" value={tab}>
            <ScoreHero result={result} />
            <ResultStats result={result} />
            <h2 className="mt-5 mb-2 text-sm font-bold text-slate-700">
              Answer review
            </h2>
            <AnswerReview answers={result.answers} />
          </TabPanel>
          <TabPanel tabsId="omr-result" id="leaderboard" value={tab}>
            {leaderboard ? (
              <LeaderboardList leaderboard={leaderboard} />
            ) : (
              <Message
                text={
                  leaderboardFailed
                    ? "Couldn't load the leaderboard right now."
                    : 'The leaderboard is not available yet.'
                }
                actionLabel={leaderboardFailed ? 'Try again' : undefined}
                onAction={reload}
              />
            )}
          </TabPanel>

          <Link
            to={PATHS.omr}
            className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-blue-600 text-base font-bold text-white hover:bg-blue-700">
            Scan another sheet
          </Link>
        </div>
      ) : (
        body
      )}
    </div>
  );
}
