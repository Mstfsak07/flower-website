import type { Metadata } from "next";

export function pageMetadata(path:string, heading:string, description:string): Metadata {
  const title = heading + " | Riva Çiçekçilik";
  return {
    title, description, alternates:{canonical:path},
    openGraph:{
      title, description, type:"website", locale:"tr_TR", siteName:"Riva Çiçekçilik", url:path,
      images:[{url:"/stitch-pages/store-07.jpg",alt:"Riva Çiçekçilik çiçek koleksiyonu"}],
    },
  };
}
