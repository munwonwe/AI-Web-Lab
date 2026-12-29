import { useOutletContext } from "react-router-dom";
import { Avatar, PageHeading, type Site } from "../components/Frame.tsx";

export function Owner() {
  const { profile } = useOutletContext<Site>();
  const fields = profile
    ? [
        ["하는 일", profile.occupation],
        ["관심사", profile.interests],
        ["취미", profile.hobbies],
        ["좋아하는 것", profile.favorites],
        ["가치관", profile.values],
        ["개인적인 목표", profile.goals],
      ].filter(([, value]) => value)
    : [];
  return (
    <>
      <PageHeading
        label="ABOUT · 나에 대하여"
        title="주인장"
        description={profile?.intro}
        art="morning.webp"
      />
      {profile && (
        <section className="panel content-panel owner-page">
          <div className="identity">
            <Avatar profile={profile} />
            <div>
              <h2>{profile.nickname}</h2>
              <p>{profile.status}</p>
            </div>
          </div>
          {profile.about && <p className="prose">{profile.about}</p>}
          <p className="prose">전자공학과 하드웨어를 바탕으로 회로, 센서, 모터와 펌웨어를 다루고 소프트웨어와 AI를 연결하는 창작에 관심이 있어요.</p>
          <a className="subtle owner-portal-link" href="../">AI-Web-Lab의 다른 작업들 ↗</a>
          {!!fields.length && (
            <dl>
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
    </>
  );
}
