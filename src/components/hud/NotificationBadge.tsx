/** Small red dot shown on corners of buttons. Renders nothing when there is nothing to show. */
export function NotificationBadge({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <span className="notification-badge" aria-hidden="true">!</span>;
}
