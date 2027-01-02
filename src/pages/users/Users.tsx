import { useState, useEffect } from "react";
import { useNotification } from "../../hooks/notification/useNotification";
import { Table, type Column } from "../../components/Table/Table";
import { UserDetailsInfo } from "./components/UserInfo/UserDetailsInfo";
import { UserRequests, type User } from "./lib/Users";
import { SearchBar } from "../../components/Search/SearchBar";
import { OnlineBadge } from "../../components/OnlineBadge/OnlineBadge";
import { RotateCcw } from "lucide-react";
import styles from "./Users.module.css";

export function UsersPage() {
    const { notify } = useNotification();

    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [search, setSearch] = useState("");

    const [page, setPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

    const [rotating, setRotating] = useState(false);

    const fetchUsers = async () => {
        if (rotating) return;

        setRotating(true);
        setStatus((prev) => (prev === "success" && users.length > 0 ? prev : "loading"));

        try {
            const data = await UserRequests.getUsers(page, 8);

            setUsers(data.content);
            setTotalPages(data.totalPages);
            setStatus("success");

        } catch (e) {
            setStatus("error");
            notify.error("Erro ao carregar a lista de usuários.");
        } finally {
            setTimeout(() => setRotating(false), 500);
        }
    }

    useEffect(() => {
        if (search.trim()) return;

        fetchUsers();
    }, [page, search]);

    const columns: Column<User>[] = [
        {
            header: "ID / Nome do Usuário",
            render: (item) => (
                <div className={styles.userInfo}>
                    <div className={styles.userNicknameRow}>
                        <strong className={styles.userNickname}>{item.nickname || "Nickname inválido"}</strong>
                        <OnlineBadge online={item.online} />
                    </div>
                    <span className={styles.userId}>{item.userId}</span>
                </div>
            ),
        },
        {
            header: "Email",
            render: (item) => (
                <div className={styles.userEmail}>
                    <span className={styles.userEmailValue}>
                        {item.email}
                    </span>
                </div>
            ),
        },
    ];

    const handleInspectUser = (item: User) => {
        setSelectedUser(item);
    }

    const handleSearchUser = async () => {
        try {
            const data = await UserRequests.findUserByUsername(search, 0, 8);

            if (data.content.length === 0) {
                notify.error(`Usuário ${search} não foi encontrado`);
                return;
            }

            notify.success(`Usuário ${search} encontrado com sucesso!`);

            setSelectedUser(data.content[0]);

        } catch {
            notify.error(`Usuário ${search} não foi encontrado`);
        }
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.titleGroup}>
                    <h1>Usuários</h1>
                    <p>Acompanhe e monitore os jogadores registrados no jogo.</p>
                </div>

                <div className={styles.headerButtons}>
                    <button
                        className={styles.refresh}
                        onClick={fetchUsers}
                    >
                        <RotateCcw className={rotating ? styles.rotating : ""} />
                    </button>

                    <SearchBar
                        value={search}
                        placeholder="Pesquisar por jogador..."
                        onChange={setSearch}
                        search={handleSearchUser}
                    />
                </div>
            </header>

            <main className={styles.content}>
                <Table<User>
                    status={users.length === 0 ? status : "success"}
                    refreshing={status === "loading" && users.length > 0}
                    errorMessage="Erro ao carregar os usuários."
                    data={users}
                    columns={columns}
                    renderActions={(item) => (
                        <>
                            <button className={styles.actionButton} onClick={() => handleInspectUser(item)}>
                                Gerenciar
                            </button>
                        </>
                    )}
                    page={page}
                    totalPages={totalPages}
                    nextPage={() => setPage((prev) => prev + 1)}
                    prevPage={() => setPage((prev) => Math.max(0, prev - 1))}
                />   
            </main>

            <UserDetailsInfo
                user={selectedUser}
                onClose={() => setSelectedUser(null)}
                onUserUpdated={fetchUsers}
            />

        </div>  
    )
}