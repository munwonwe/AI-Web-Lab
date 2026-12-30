export type Print = {
  ending:string; lines:string[]; words?:string[]; question:string
  art:string // sanitized self-contained SVG markup WITH svg root and viewBox, no personal text
  ratio?:number // width / height, default 0.8
  wallpaper?:boolean
  noSave?:boolean
}
export type WorkProps = {
 seed:number; count:number; me:number; round:number // zero-based participant & round
 paused:boolean; reduced:boolean; sound:boolean
  memo:string; setMemo:(text:string)=>void
  ambient?:(effect:string,near:number,far:number)=>void
 play:(effect:string,pan?:number,duration?:number)=>void
 draft:unknown; remember:(draft:unknown)=>void // optional, JSON private for this participant, solo resume
 history:unknown[][] // completed rounds of approved payloads in participant order
 submit:(payload:unknown, privateDraft?:unknown)=>void // auto next participant, round barrier, remount
 finish:(print:Print)=>void // solo or shared finale, called by one, broadcast to all
 scene:(index:number)=>void // 0..4 in effect
}
