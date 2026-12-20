import { createPortal } from 'react-dom';
import type { UserProfile } from '../types/cronium';
import { AiPeoplePromptPanel } from './AiPeoplePromptPanel';

interface PeopleSearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  currentUser: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessagePeer: (peerId: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
}

export function PeopleSearchModal({
  open,
  initialQuery = '',
  onClose,
  currentUser,
  followedAuthorIds,
  onToggleFollow,
  onMessagePeer,
  onOpenUserProfile,
}: PeopleSearchModalProps) {
  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI People Finder"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-12 p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] max-h-[86vh] rounded-[28px] bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col view-enter"
      >
        <AiPeoplePromptPanel
          initialQuery={initialQuery}
          currentUser={currentUser}
          followedAuthorIds={followedAuthorIds}
          onToggleFollow={onToggleFollow}
          onMessagePeer={(peerId) => {
            onClose();
            onMessagePeer(peerId);
          }}
          onOpenUserProfile={(profileIdOrName) => {
            onClose();
            onOpenUserProfile(profileIdOrName);
          }}
          onBack={onClose}
          scrollable
        />
      </div>
    </div>,
    document.body
  );
}
