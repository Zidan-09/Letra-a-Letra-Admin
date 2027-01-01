import { useState, useEffect } from "react";
import { useProfile } from "../../hooks/profile/useProfile";
import { useAuth } from "../../hooks/auth/useAuth";
import { useServerInfo } from "../../hooks/server-info/useServerInfo";
import { useNavigate } from "react-router-dom";
import { Bell, Server, ArrowLeft } from "lucide-react";
import { formatDateTimeBR } from "../../utils/date";
import { formatUptime } from "../../utils/uptimeFormatter";
import styles from "./Header.module.css";

export function Header() {
    const [admin, setAdmin] = useState<{ id: string; username: string; email: string; }>();
    const [notifications, setNotifications] = useState<string[]>([]);
    const [profilePanelOpen, setProfilePanelOpen] = useState(false);
    const [serverInfoOpen, setServerInfoOpen] = useState(false);

    const { id, username, email, reset } = useProfile();
    const { logout } = useAuth();
    const { serverInfo } = useServerInfo();

    const navigate = useNavigate();

    useEffect(() => {
        setAdmin({
            id,
            username,
            email
        });

        setNotifications([])
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setProfilePanelOpen(false);
                setServerInfoOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleLogout = () => {
        reset();
        logout();

        navigate("/");
    }

    const handleOpenProfilePanel = () => {
        setServerInfoOpen(false);
        setProfilePanelOpen(true);
    }

    const openServerInfo = () => {
        setServerInfoOpen(true);
    }

    // Technical server info (payload of GET /admin/info; `version` is shown
    // in the dashboard badge and intentionally not repeated here).
    const environment = serverInfo?.environment?.trim();
    const serverInfoRows: Array<{ label: string; value: string }> = [
        { label: "Nome da aplicação", value: serverInfo?.name?.trim() || "—" },
        { label: "Framework", value: serverInfo?.framework?.name?.trim() || "—" },
        { label: "Versão do framework", value: serverInfo?.framework?.version?.trim() || "—" },
        { label: "Versão do Java", value: serverInfo?.javaVersion?.trim() || "—" },
        { label: "Banco de dados", value: serverInfo?.database?.engine?.trim() || "—" },
        { label: "Versão do banco de dados", value: serverInfo?.database?.version?.trim() || "—" },
        { label: "Sistema operacional", value: serverInfo?.operatingSystem?.trim() || "—" },
        { label: "Inicialização do servidor", value: formatDateTimeBR(serverInfo?.startedAt) },
        { label: "Uptime", value: formatUptime(serverInfo?.uptimeSeconds) },
    ];

    const environmentBadgeClass = environment === "prod"
        ? styles.envProd
        : environment === "dev" || environment === "development" || environment === "local"
            ? styles.envDev
            : styles.envDefault;

    return (
        <header className={styles.header}>
            <div className={styles.left}>
                {/* vazio por enquanto */}
            </div>

            <div className={styles.right}>
                <div className={styles.notifications}>
                    {notifications.length > 0 && <span className={styles.notificationDot}></span>}
                    <Bell />
                </div>

                <button onClick={handleOpenProfilePanel}>
                    {admin?.username.split(" ")[0]}
                </button>
            </div>

            <div
                className={`${styles.overlay} ${profilePanelOpen ? styles.showOverlay : styles.hideOverlay}`}
                onClick={() => {
                    setProfilePanelOpen(false);
                    setServerInfoOpen(false);
                }}
            >
                <div
                    className={`${styles.profilePanel} ${
                        profilePanelOpen ? styles.show : styles.hide
                    }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className={styles.profileHeader}>
                        <h3>{admin?.username}</h3>
                        <span>Administrador</span>
                    </div>

                    <div className={styles.profileContent}>
                        <button className={styles.serverInfoButton} onClick={openServerInfo}>
                            <Server size={18} />
                            <span>Informações do servidor</span>
                        </button>

                        <button className={styles.logout} onClick={handleLogout}>
                            Logout
                        </button>
                    </div>

                    <div
                        className={`${styles.serverInfoPanel} ${
                            serverInfoOpen ? styles.showServerInfo : styles.hideServerInfo
                        }`}
                    >
                        <div className={styles.serverInfoHeader}>
                            <button
                                className={styles.backButton}
                                onClick={() => setServerInfoOpen(false)}
                                aria-label="Voltar"
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <h3>Informações do servidor</h3>
                        </div>

                        <div className={styles.serverInfoContent}>
                            <div className={styles.serverInfoRow}>
                                <span className={styles.serverInfoLabel}>Ambiente</span>
                                {environment ? (
                                    <span className={`${styles.envBadge} ${environmentBadgeClass}`}>
                                        {environment}
                                    </span>
                                ) : (
                                    <span className={styles.serverInfoValue}>—</span>
                                )}
                            </div>

                            {serverInfoRows.map(({ label, value }) => (
                                <div key={label} className={styles.serverInfoRow}>
                                    <span className={styles.serverInfoLabel}>{label}</span>
                                    <span className={styles.serverInfoValue}>{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}
