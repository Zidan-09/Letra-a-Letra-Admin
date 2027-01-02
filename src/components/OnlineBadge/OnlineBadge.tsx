import styles from "./OnlineBadge.module.css";

interface OnlineBadgeProps {
    online: boolean;
}

export function OnlineBadge({ online }: OnlineBadgeProps) {
    return (
        <span className={`${styles.badge} ${online ? styles.online : styles.offline}`}>
            {online ? "Online" : "Offline"}
        </span>
    );
}
