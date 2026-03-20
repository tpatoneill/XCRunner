import { useState, useRef } from 'react';
import { colors } from '../../theme';
import useAuthStore from '../../../../shared/store/useAuthStore';
import useChatStore from '../../../../shared/store/useChatStore';
import PhotoPreview from './PhotoPreview';
import PollComposer from './PollComposer';

export default function Composer() {
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const team = useAuthStore((s) => s.team);
  const sendPost = useChatStore((s) => s.sendPost);
  const sendPhoto = useChatStore((s) => s.sendPhoto);
  const createPoll = useChatStore((s) => s.createPoll);

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  // Photo state
  const [photoFile, setPhotoFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const fileInputRef = useRef(null);

  // Poll state
  const [showPollComposer, setShowPollComposer] = useState(false);

  const teamId = team?.id;
  const profileId = currentProfile?.id;

  const handleSendText = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending || !teamId || !profileId) return;
    setSending(true);
    try {
      await sendPost(teamId, profileId, trimmed);
      setText('');
    } catch (err) {
      console.error('Send failed:', err);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoCaption('');
      setShowPollComposer(false);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePhotoSend = async () => {
    if (!photoFile || sending || !teamId || !profileId) return;
    setSending(true);
    try {
      await sendPhoto(teamId, profileId, photoCaption, photoFile, photoFile.name);
      setPhotoFile(null);
      setPhotoCaption('');
    } catch (err) {
      console.error('Photo send failed:', err);
    } finally {
      setSending(false);
    }
  };

  const handlePollSubmit = async (question, options) => {
    if (sending || !teamId || !profileId) return;
    setSending(true);
    try {
      await createPoll(teamId, profileId, question, options);
      setShowPollComposer(false);
    } catch (err) {
      console.error('Poll create failed:', err);
    } finally {
      setSending(false);
    }
  };

  const avatarInitial = currentProfile?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <div style={{
      borderTop: `1px solid ${colors.border}`,
      background: colors.surface,
      padding: '10px 14px',
      position: 'relative',
    }}>
      {/* Photo preview overlay */}
      <PhotoPreview
        file={photoFile}
        caption={photoCaption}
        onCaptionChange={setPhotoCaption}
        onCancel={() => { setPhotoFile(null); setPhotoCaption(''); }}
        onSend={handlePhotoSend}
        sending={sending}
      />

      {/* Poll composer overlay */}
      {showPollComposer && (
        <PollComposer
          onSubmit={handlePollSubmit}
          onCancel={() => setShowPollComposer(false)}
          sending={sending}
        />
      )}

      {/* Main row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        {/* Avatar */}
        {currentProfile?.avatar_url ? (
          <img
            src={currentProfile.avatar_url}
            alt={currentProfile.name}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        ) : (
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: colors.accentLight,
            color: colors.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 13,
            flexShrink: 0,
          }}>
            {avatarInitial}
          </div>
        )}

        {/* Text input */}
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message your team..."
          style={{
            flex: 1,
            padding: '9px 14px',
            borderRadius: 20,
            border: `1px solid ${colors.border}`,
            fontSize: 14,
            outline: 'none',
            background: colors.surfaceAlt,
            color: colors.text,
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSendText}
          disabled={!text.trim() || sending}
          style={{
            background: text.trim() ? colors.accent : colors.border,
            color: text.trim() ? '#fff' : colors.textMuted,
            border: 'none',
            borderRadius: '50%',
            width: 34,
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: text.trim() ? 'pointer' : 'default',
            flexShrink: 0,
            fontSize: 16,
          }}
          title="Send"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>

      {/* Action buttons row */}
      <div style={{
        display: 'flex',
        gap: 16,
        paddingTop: 6,
        paddingLeft: 42,
      }}>
        {/* Camera / photo button */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoSelect}
          style={{ display: 'none' }}
        />
        <button
          onClick={() => {
            setShowPollComposer(false);
            fileInputRef.current?.click();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: colors.textMuted,
            cursor: 'pointer',
            padding: '2px 0',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 13,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          Photo
        </button>

        {/* Poll button */}
        <button
          onClick={() => {
            setPhotoFile(null);
            setShowPollComposer(!showPollComposer);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: showPollComposer ? colors.accent : colors.textMuted,
            cursor: 'pointer',
            padding: '2px 0',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 13,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="9" y1="8" x2="9" y2="16" />
            <line x1="15" y1="11" x2="15" y2="16" />
            <line x1="12" y1="5" x2="12" y2="16" />
          </svg>
          Poll
        </button>
      </div>
    </div>
  );
}
