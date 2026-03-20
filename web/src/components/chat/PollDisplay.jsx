import { useState } from 'react';
import { colors } from '../../theme';
import useChatStore from '../../../../shared/store/useChatStore';
import useAuthStore from '../../../../shared/store/useAuthStore';

export default function PollDisplay({ post }) {
  const vote = useChatStore((s) => s.vote);
  const currentProfile = useAuthStore((s) => s.currentProfile);
  const [voting, setVoting] = useState(false);

  const options = post.poll_options || [];

  // Compute vote counts per option
  const optionCounts = options.map((opt) => {
    const count =
      opt.votes && opt.votes.length > 0 && opt.votes[0].count != null
        ? opt.votes[0].count
        : 0;
    return { ...opt, count };
  });

  const totalVotes = optionCounts.reduce((sum, o) => sum + o.count, 0);

  // Check if user already voted (we check if any option has votes from this user)
  // Since we don't have per-user vote data in the aggregate, we track it locally
  const [votedOptionId, setVotedOptionId] = useState(null);
  const hasVoted = votedOptionId !== null;

  const handleVote = async (optionId) => {
    if (hasVoted || voting || !currentProfile) return;
    setVoting(true);
    try {
      await vote(optionId, currentProfile.id);
      setVotedOptionId(optionId);
    } catch (err) {
      console.error('Vote failed:', err);
    } finally {
      setVoting(false);
    }
  };

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{
        fontSize: 15,
        fontWeight: 600,
        color: colors.text,
        marginBottom: 10,
      }}>
        {post.content}
      </div>

      {optionCounts.map((opt) => {
        const pct = totalVotes > 0 ? Math.round((opt.count / totalVotes) * 100) : 0;
        const isSelected = votedOptionId === opt.id;

        return (
          <button
            key={opt.id}
            onClick={() => handleVote(opt.id)}
            disabled={hasVoted || voting}
            style={{
              display: 'block',
              width: '100%',
              position: 'relative',
              padding: '10px 14px',
              marginBottom: 6,
              borderRadius: 8,
              border: isSelected
                ? `2px solid ${colors.accent}`
                : `1px solid ${colors.border}`,
              background: colors.surface,
              cursor: hasVoted ? 'default' : 'pointer',
              textAlign: 'left',
              overflow: 'hidden',
              fontSize: 14,
            }}
          >
            {/* Fill bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: `${pct}%`,
                background: isSelected ? colors.accentLight : colors.surfaceAlt,
                borderRadius: 8,
                transition: 'width 0.3s ease',
              }}
            />
            <div style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <span style={{
                color: colors.text,
                fontWeight: isSelected ? 600 : 400,
              }}>
                {opt.label}
              </span>
              {(hasVoted || totalVotes > 0) && (
                <span style={{
                  color: colors.textMuted,
                  fontSize: 13,
                  fontWeight: 500,
                  marginLeft: 8,
                }}>
                  {pct}%
                </span>
              )}
            </div>
          </button>
        );
      })}

      <div style={{
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 4,
      }}>
        {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
