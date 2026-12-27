import { Check, ChevronRight, Compass, MessageCircle, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { asset } from './data'
import { communityLeaders, type CommunityLeader } from './communityLeaders'
import './communityLeadership.css'

const symbols = { leader: Compass, finance: Wallet, community: MessageCircle }

function LeaderCard({ person, selected, choose }: {
  person: CommunityLeader
  selected: boolean
  choose: () => void
}) {
  const Symbol = symbols[person.id]
  return (
    <button
      type="button"
      className={`leaders-card leaders-${person.id} leaders-theme-${person.theme}`}
      aria-pressed={selected}
      aria-controls="leaders-detail"
      onClick={choose}
    >
      <span className="leaders-symbol"><Symbol size={27} strokeWidth={1.65} aria-hidden="true" /></span>
      <span className="leaders-card-name">{person.name}</span>
      <span className="leaders-card-role">{person.role}</span>
      <span className="leaders-card-english" lang="en">{person.englishRole}</span>
      <span className="leaders-card-indicator" aria-hidden="true">
        {selected ? <Check size={15} /> : <ChevronRight size={15} />}
      </span>
    </button>
  )
}

function Connection({ reverse = false, selected }: { reverse?: boolean; selected: CommunityLeader['id'] }) {
  return (
    <div className={`leaders-connection ${reverse ? 'leaders-connection-return' : ''}`} aria-hidden="true">
      <span className="leaders-stem" data-active="true" />
      <span className="leaders-branch leaders-branch-left" data-active={selected === 'finance' || selected === 'leader'} />
      <span className="leaders-branch leaders-branch-right" data-active={selected === 'community' || selected === 'leader'} />
    </div>
  )
}

export function CommunityLeadership() {
  const [selected, setSelected] = useState<CommunityLeader['id']>('leader')
  const person = communityLeaders.find(leader => leader.id === selected)!
  const Symbol = symbols[person.id]
  const card = (leader: CommunityLeader) => <LeaderCard key={leader.id} person={leader} selected={selected === leader.id} choose={() => setSelected(leader.id)} />
  return (
    <section className="community-leadership" aria-labelledby="leaders-title">
      <div className="wrap leaders-wrap">
        <header className="leaders-heading">
          <img className="leaders-brand-mark" src={asset('mark.svg')} alt="" width="62" height="62" />
          <p className="eyebrow" lang="en">OUR COMMUNITY LEADERS</p>
          <h2 id="leaders-title">FRONTIER를 함께 만들어가는 사람들</h2>
          <p>서로 다른 역할, 하나의 방향. 새로운 경험과 소중한 추억을 함께 만들어가는 FRONTIER의 운영진을 소개합니다.</p>
        </header>
        <div className="leaders-layout">
          <div className="leaders-map" aria-label="FRONTIER 운영진 협력 구조" role="group">
            <div className="leaders-map-head">
              <h3>운영진과 회원</h3>
              <p>연결선은 협력과 역할 분담을 의미합니다.</p>
            </div>
            <div className={`leaders-network leaders-theme-${person.theme}`}>
              {card(communityLeaders[0])}
              <Connection selected={selected} />
              <div className="leaders-partners">
                {communityLeaders.slice(1).map(card)}
              </div>
              <Connection reverse selected={selected} />
              <div className="leaders-members">
                <Users size={23} strokeWidth={1.7} aria-hidden="true" />
                <span><strong lang="en">FRONTIER MEMBERS</strong><small>함께 경험을 만들어가는 모든 회원</small></span>
              </div>
            </div>
            <p className="leaders-map-hint">운영진 카드를 선택해 역할을 확인해 보세요.</p>
          </div>
          <div className="leaders-details" id="leaders-detail" aria-live="polite" aria-atomic="true">
            <article key={person.id} className={`leaders-profile leaders-theme-${person.theme}`}>
              <span className="leaders-profile-symbol"><Symbol size={36} strokeWidth={1.45} aria-hidden="true" /></span>
              <div className="leaders-profile-title">
                <p lang="en">{person.englishRole}</p>
                <h3>{person.name} <span>· {person.role}</span></h3>
              </div>
              <p className="leaders-introduction">{person.introduction}</p>
              <h4>주요 역할</h4>
              <ul>
                {person.responsibilities.map(role => <li key={role}><Check size={16} aria-hidden="true" />{role}</li>)}
              </ul>
            </article>
          </div>
        </div>
        <p className="leaders-closing">FRONTIER의 주인공은 <strong>우리 모두</strong>입니다.</p>
      </div>
    </section>
  )
}
