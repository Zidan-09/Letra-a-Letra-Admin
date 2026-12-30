import { useEffect, useState } from "react";
import { useNotification } from "../../../../hooks/notification/useNotification";
import { useModalDraft } from "../../../../hooks/useModalDraft";
import { AdminRequests, type Action, type Admin, type Key } from "../../lib/Admins";
import styles from "./EditAdminPopup.module.css";

interface EditAdminPopupProps {
    isOpen: boolean;
    admin: Admin | null;
    onClose: () => void;
    onSuccess?: () => void;
}

const KEYS: Key[] = [
    "USER",
    "LOGS",
    "ADMIN",
    "ITEMS",
    "GAME",
    "LEVELS",
    "OFFERS",
    "TRANSACTIONS",
    "AUDIT",
    "TICKET"
];

const ACTIONS: Action[] = [
    "VIEW",
    "CREATE",
    "EDIT",
    "DELETE",
    "TOGGLE"
];

export function EditAdminPopup({
    isOpen,
    admin,
    onClose,
    onSuccess
}: EditAdminPopupProps) {
    const { notify } = useNotification();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [permissions, setPermissions] = useState<
        Map<Key, Set<Action>>
    >(new Map());
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);

    const [loading, setLoading] = useState(false);

    function createSuperAdminPermissions(): Map<Key, Set<Action>> {
        return new Map(
            KEYS.map(key => [
                key,
                new Set(ACTIONS)
            ])
        );
    }

    function toggleSuperAdmin() {
        setIsSuperAdmin(prev => {
            const next = !prev;
            setPermissions(next ? createSuperAdminPermissions() : new Map());
            return next;
        });
    }

    // Per-record draft: reopening the same admin restores the values
    // (username, e-mail, permission toggles, super-admin) typed before an
    // accidental close; another admin always starts from their own record.
    type AdminDraft = {
        username: string;
        email: string;
        isSuperAdmin: boolean;
        permissions: Map<Key, Set<Action>>;
    };
    const { snapshotFor, save, clear, untrack } = useModalDraft<AdminDraft>();

    useEffect(() => {
        if (!admin) {
            untrack();
            return;
        }

        const draft = snapshotFor(admin.id);
        if (draft) {
            setUsername(draft.username);
            setEmail(draft.email);
            setIsSuperAdmin(draft.isSuperAdmin);
            setPermissions(draft.permissions);
            return;
        }

        setUsername(admin.username);
        setEmail(admin.email);
        setIsSuperAdmin(false);

        const map = new Map<Key, Set<Action>>();

        admin.permissions.forEach(permission => {
            map.set(
                permission.key,
                new Set(permission.actions)
            );
        });

        setPermissions(map);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin]);


    if (!isOpen || !admin) return null;


    function togglePermission(
        key: Key,
        action: Action
    ) {

        setPermissions(previous => {

            const updated = new Map(previous);

            const actions = new Set(
                updated.get(key) ?? []
            );


            if (actions.has(action)) {
                actions.delete(action);
            } else {
                actions.add(action);
            }


            updated.set(key, actions);

            return updated;
        });
    }

    const handleSubmit = async () => {
        if (loading) return;

        // Snapshot so an accidental close restores these values.
        save({ username, email, isSuperAdmin, permissions });

        setLoading(true);

        try {
            const payload = {
                id: admin?.id,
                username,
                email,
                isSuperAdmin,
                permissions: Array.from(
                    permissions.entries()
                ).map(([key, actions]) => ({
                    key,
                    actions: Array.from(actions)
                }))
            };

            await AdminRequests.updateAdmin(payload);

            notify.success("Administrador atualizado com sucesso!");

            clear();

            onSuccess?.();
            onClose();  
        } catch (err) {
            notify.error("Erro ao editar Administrador");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className={`${styles.overlay} ${loading ? styles.loading : ""}`}
            onClick={onClose}
        >

            <div
                className={styles.modal}
                onClick={e => e.stopPropagation()}
            >

                <header className={styles.header}>

                    <div>

                        <span className={styles.typeBadge}>
                            EDIT ADMIN
                        </span>

                        <h2 className={styles.title}>
                            {admin.username}
                        </h2>

                        <span className={styles.adminId}>
                            ID: {admin.id}
                        </span>

                    </div>


                    <button
                        className={styles.closeButton}
                        onClick={onClose}
                    >
                        &times;
                    </button>

                </header>


                <div className={styles.body}>


                    <section className={styles.section}>

                        <h3 className={styles.sectionTitle}>
                            Informações Gerais
                        </h3>


                        <div className={styles.formGrid}>

                            <div className={styles.field}>

                                <label>
                                    Usuário
                                </label>

                                <input
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                />

                            </div>


                            <div className={styles.field}>

                                <label>
                                    Email
                                </label>

                                <input
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />

                            </div>

                        </div>

                    </section>



                    <section className={styles.section}>

                        <h3 className={styles.sectionTitle}>
                            Permissões
                        </h3>
                        
                        <div className={styles.superAdminContainer}>
                            <label className={styles.checkbox}>
                                <button
                                    key="isAdmin"
                                    id="isSuperAdmin"
                                    className={`${styles.permissionToggle} ${
                                        isSuperAdmin ? styles.enabled : styles.disabled
                                    }`}
                                    onClick={toggleSuperAdmin}
                                >
                                    <span />
                                </button>

                                Super Admin
                            </label>
                        </div>


                        <div className={styles.permissionTable}>


                            <div className={styles.permissionRowHeader}>

                                <span>
                                    Recurso
                                </span>


                                {ACTIONS.map(action => (
                                    <span key={action}>
                                        {action}
                                    </span>
                                ))}

                            </div>



                            {
                                KEYS.map(key => (

                                    <div
                                        key={key}
                                        className={styles.permissionRow}
                                    >

                                        <strong>
                                            {key}
                                        </strong>


                                        {
                                            ACTIONS.map(action => {

                                                const active =
                                                    permissions
                                                        .get(key)
                                                        ?.has(action) ?? false;

                                                return (
                                                    <button
                                                        key={action}
                                                        className={`${styles.permissionToggle} ${
                                                            active ? styles.enabled : styles.disabled
                                                        }`}
                                                        onClick={() => togglePermission(key, action)}
                                                    >
                                                        <span />
                                                    </button>
                                                );

                                            })
                                        }


                                    </div>

                                ))
                            }


                        </div>


                    </section>


                </div>



                <footer className={styles.footer}>

                    <button
                        className={styles.cancelButton}
                        onClick={() => {
                            clear();
                            onClose();
                        }}
                    >
                        Cancelar
                    </button>


                    <button
                        className={`${styles.saveButton} ${loading ? styles.disabled : ""}`}
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        Salvar
                    </button>

                </footer>


            </div>

        </div>
    );
}