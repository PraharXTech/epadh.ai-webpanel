import AppIcon from '@/components/common/AppIcon';
import { BRAND } from '@/config/brand';
import QuickPromptChips from './QuickPromptChips';

// First screen of a brand-new conversation: a greeting and the quick prompts, so there is
// something useful to tap before typing anything.
export default function EmptyChatState({ topicName, onPrompt, disabled }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="m-auto flex w-full max-w-xl flex-col items-center px-4 py-6">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-linear-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-600/25 [@media(max-height:620px)]:hidden">
          <AppIcon name="bot" size={30} color="#ffffff" />
        </span>
        <h2 className="mt-4 text-center text-lg font-extrabold text-slate-900 sm:text-xl">
          Hi, main {BRAND.tutorName} hoon
        </h2>
        <p className="mt-1 max-w-md text-center text-sm text-slate-500">
          {topicName
            ? `${topicName} ke baare mein kuch bhi poochho, Hinglish mein samjhaunga.`
            : 'Apni padhai se juda koi bhi sawal poochho, Hinglish mein samjhaunga.'}
        </p>
        <div className="mt-6 w-full">
          <QuickPromptChips onPress={onPrompt} disabled={disabled} cards />
        </div>
      </div>
    </div>
  );
}
