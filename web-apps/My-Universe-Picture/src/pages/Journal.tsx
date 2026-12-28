import { ArrowRight } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { PageHeading, type Site } from "../components/Frame.tsx";
import { dateLabel } from "../content.ts";

export function Journal() {
  const { posts } = useOutletContext<Site>();
  return <>
    <PageHeading label="JOURNAL · 작은 책상" title="작은 책상" description="하루의 생각과 마음을 담아 둔 조용한 기록장." art="desk.webp"/>
    <section className="journal-paper">
      <p className="attic-kicker">OPEN NOTEBOOK</p>
      <h2>기록의 시간</h2>
      {posts.length===0 && <p>아직 공개한 기록이 없습니다.</p>}
      {posts.map(post=><Link className="journal-entry" to={"/board/"+post.id} key={post.id}>
        <time dateTime={post.date}>{dateLabel(post.date)}</time><div><span>{post.category}</span><h3>{post.title}</h3><p>{post.body.split("\n").find(line=>line.trim() && !line.startsWith("#"))?.slice(0,140)}</p></div><ArrowRight size={20}/>
      </Link>)}
      <Link className="subtle" to="/board">검색과 즐겨찾기는 생각의 서랍에서 <ArrowRight size={15}/></Link>
    </section>
  </>;
}
