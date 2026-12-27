import type { Metadata } from "next";

export function pageMetadata(path:string, heading:string, description:string): Metadata {
  const title = heading + " | Riva Çiçekçilik";
  return {
    title, description, alternates:{canonical:path},
    openGraph:{
      title, description, type:"website", locale:"tr_TR", siteName:"Riva Çiçekçilik", url:path,
      images:[{url:"/og-riva.jpg",width:1200,height:630,alt:"Riva Çiçekçilik çiçek koleksiyonu"}],
    },
  };
}
