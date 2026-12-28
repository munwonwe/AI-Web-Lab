import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useOutletContext } from "react-router-dom";
import { PageHeading, type Site } from "../components/Frame.tsx";
import { api } from "../features/content-api.ts";
import type {
  Category,
  Post,
  PostPage,
  Profile,
} from "../../shared/contracts.ts";
import "../styles/admin.css";

type User = { username: string };
const visibility = { public: "공개", private: "비공개", draft: "초안" };
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "요청에 실패했습니다.";
const profileFields = {
  nickname: "닉네임",
  status: "상태 메시지",
  intro: "소개",
  occupation: "하는 일",
  interests: "관심사",
  hobbies: "취미",
  favorites: "좋아하는 것",
  values: "가치관",
  goals: "목표",
  about: "자기소개",
  avatar: "아바타 파일 (공개 경로)",
} satisfies Record<keyof Profile, string>;

function EditorForm({
  children,
  onSave,
}: {
  children: ReactNode;
  onSave: (data: FormData) => Promise<void>;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMessage("");
    setPending(true);
    try {
      await onSave(form);
      setMessage("저장했습니다.");
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="admin-form" onSubmit={(event) => void save(event)}>
      <fieldset disabled={pending}>{children}</fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export default function Admin() {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api<User>("/auth/me", { signal: controller.signal }).then(setUser, () => {
      if (!controller.signal.aborted) setUser(null);
    });
    return () => controller.abort();
  }, []);
  return (
    <>
      <PageHeading label="ROOM OWNER" title="다락방 관리자" />
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {user === undefined ? (
        <p role="status">인증 상태를 확인합니다.</p>
      ) : user ? (
        <>
          <p>
            {user.username}{" "}
            <button
              onClick={() => {
                void api("/auth/logout", { method: "POST" }).then(
                  () => {
                    setUser(null);
                    setError("");
                  },
                  (reason: unknown) => setError(errorMessage(reason)),
                );
              }}
            >
              로그아웃
            </button>
          </p>
          <ContentEditor />
        </>
      ) : (
        <section className="panel content-panel">
          <EditorForm
            onSave={async (form) =>
              setUser(
                await api<User>("/auth/login", {
                  method: "POST",
                  body: {
                    username: form.get("username"),
                    password: form.get("password"),
                  },
                }),
              )
            }
          >
            <label>
              관리자 아이디
              <input
                name="username"
                autoComplete="username"
                required
                maxLength={48}
              />
            </label>
            <label>
              비밀번호
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={256}
              />
            </label>
            <button>로그인</button>
          </EditorForm>
        </section>
      )}
    </>
  );
}

function ContentEditor() {
  const { profile, settings, reloadContent } = useOutletContext<Site>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<PostPage>();
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [post, setPost] = useState<Post>();
  const [category, setCategory] = useState<Category>();
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      api<Category[]>("/categories", options),
      api<PostPage>("/admin/posts?page=" + page, options),
    ]).then(
      ([nextCategories, nextPosts]) => {
        if (controller.signal.aborted) return;
        if (page > 1 && !nextPosts.items.length) {
          setPage(page - 1);
          return;
        }
        setCategories(nextCategories);
        setPosts(nextPosts);
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(reason));
      },
    );
    return () => controller.abort();
  }, [page, revision]);

  function refresh() {
    setError("");
    setRevision((value) => value + 1);
    reloadContent();
  }

  async function remove(path: string, reset: () => void) {
    if (!window.confirm("삭제할까요?")) return;
    setDeleting(true);
    try {
      await api(path, { method: "DELETE" });
      reset();
      refresh();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="admin-panels">
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <section className="panel content-panel">
        <h2>게시글 관리</h2>
        <button onClick={() => setPost(undefined)}>새 게시글</button>
        <ul>
          {posts?.items.map((item) => (
            <li key={item.id}>
              <button onClick={() => setPost(item)}>
                {item.title} · {visibility[item.visibility]}
              </button>
            </li>
          ))}
        </ul>
        <div className="actions">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            이전
          </button>
          <span>{page}</span>
          <button
            disabled={!posts || page * posts.pageSize >= posts.total}
            onClick={() => setPage(page + 1)}
          >
            다음
          </button>
        </div>
        <EditorForm
          key={post?.id ?? "new"}
          onSave={async (form) => {
            const saved = await api<Post>(
              post ? "/posts/" + post.id : "/posts",
              {
                method: post ? "PATCH" : "POST",
                body: {
                  title: form.get("title"),
                  body: form.get("body"),
                  categoryId: Number(form.get("category")),
                  visibility: form.get("visibility"),
                  tags: String(form.get("tags"))
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean),
                },
              },
            );
            setPost(saved);
            if (!post) setPage(1);
            refresh();
          }}
        >
          <label>
            글 제목
            <input
              name="title"
              defaultValue={post?.title}
              maxLength={150}
              required
            />
          </label>
          <label>
            카테고리
            <select
              name="category"
              defaultValue={post?.categoryId ?? ""}
              required
            >
              <option value="" disabled>
                선택하세요
              </option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            공개 상태
            <select
              name="visibility"
              defaultValue={post?.visibility ?? "draft"}
            >
              {Object.entries(visibility).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            태그 (쉼표로 구분)
            <input name="tags" defaultValue={post?.tags.join(", ")} />
          </label>
          <label>
            본문 (Markdown)
            <textarea
              name="body"
              rows={8}
              maxLength={30000}
              defaultValue={post?.body}
            />
          </label>
          <div className="actions">
            <button disabled={!categories.length}>게시글 저장</button>
            {post && (
              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  void remove("/posts/" + post.id, () => setPost(undefined))
                }
              >
                게시글 삭제
              </button>
            )}
          </div>
        </EditorForm>
      </section>
      <section className="panel content-panel">
        <h2>카테고리 관리</h2>
        <label>
          수정할 카테고리
          <select
            value={category?.id ?? ""}
            onChange={(event) =>
              setCategory(
                categories.find(
                  (item) => item.id === Number(event.target.value),
                ),
              )
            }
          >
            <option value="">새 카테고리</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <EditorForm
          key={category?.id ?? "new"}
          onSave={async (form) => {
            setCategory(
              await api<Category>(
                category ? "/categories/" + category.id : "/categories",
                {
                  method: category ? "PATCH" : "POST",
                  body: { name: form.get("name") },
                },
              ),
            );
            refresh();
          }}
        >
          <label>
            카테고리 이름
            <input
              name="name"
              defaultValue={category?.name}
              required
              maxLength={36}
            />
          </label>
          <div className="actions">
            <button>카테고리 저장</button>
            {category && (
              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  void remove("/categories/" + category.id, () =>
                    setCategory(undefined),
                  )
                }
              >
                카테고리 삭제
              </button>
            )}
          </div>
        </EditorForm>
      </section>
      <section className="panel content-panel">
        <h2>공개 프로필</h2>
        <EditorForm
          key={JSON.stringify(profile)}
          onSave={async (form) => {
            await api("/profile", {
              method: "PATCH",
              body: Object.fromEntries(form),
            });
            refresh();
          }}
        >
          {Object.entries(profileFields).map(([name, label]) => (
            <label key={name}>
              {label}
              <input
                name={name}
                defaultValue={profile[name as keyof Profile]}
                required={name === "nickname"}
              />
            </label>
          ))}
          <button>프로필 저장</button>
        </EditorForm>
      </section>
      <section className="panel content-panel">
        <h2>사이트 설정</h2>
        <EditorForm
          key={JSON.stringify(settings)}
          onSave={async (form) => {
            await api("/settings", {
              method: "PATCH",
              body: Object.fromEntries(form),
            });
            refresh();
          }}
        >
          <label>
            사이트 제목
            <input
              name="title"
              defaultValue={settings.title}
              maxLength={160}
              required
            />
          </label>
          <label>
            사이트 설명
            <input
              name="description"
              defaultValue={settings.description}
              maxLength={320}
            />
          </label>
          <label>
            기본 스킨
            <select name="theme" defaultValue={settings.theme}>
              <option value="midnight">Midnight</option>
              <option value="amber">Amber</option>
            </select>
          </label>
          <button>설정 저장</button>
        </EditorForm>
      </section>
    </div>
  );
}
