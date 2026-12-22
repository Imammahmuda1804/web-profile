// Keys are persisted in the visitor's browser, never in a published portfolio.
export const visualStyles = {
  original: {name:"Original", song:"studio", swatch:["#f5c480","#865739"], id:"Kayu hangat dan cahaya alami", en:"Warm wood and natural light"},
  comic: {name:"Spider-Verse", mood:"golden", song:"sunflower", swatch:["#ff4272","#36c4ed"], id:"Tinta, titik cetak, dan kilas warna", en:"Inky shadows and halftone dots"},
  city: {name:"Night City", mood:"midnight", song:"stay", swatch:["#ef38ad","#17e8fa"], id:"Neon dan lampu kota di balik jendela", en:"Neon signs and passing city lights"},
  quiet: {name:"Quiet Afternoon", mood:"morning", song:"studio", swatch:["#ffe9a3","#789969"], id:"Awan lembut dan tirai tertiup angin", en:"Soft clouds and a breeze"},
  lumiere: {name:"Lumière", mood:"midnight", song:"lumiere", swatch:["#fabe58","#672342"], id:"Cahaya keemasan dan kelopak merah", en:"Golden light and crimson petals"},
  match: {name:"Match Night", mood:"midnight", song:"barca", swatch:["#bf163c","#244be6"], id:"Sorot stadion dalam biru dan merah", en:"Blue and red stadium lights"},
};

export function savedStyle(value,legacy,unlocked){
  if(!value && legacy==="on")return "comic";
  return Object.hasOwn(visualStyles,value) && (value!=="match" || unlocked)?value:"original";
}

export const weatherOptions={
  auto:["Ikuti tema","Follow style"],
  clear:["Cerah","Clear"],
  drizzle:["Gerimis","Drizzle"],
  rain:["Hujan","Rain"],
  after:["Sehabis hujan","After Rain"],
};

export function savedWeather(value){
  return Object.hasOwn(weatherOptions,value)?value:"auto";
}

export function studioAtmosphere(style,mood,choice){
  // "rain" is also the original CMS key for overcast light.
  const weather=choice==="auto"?(style==="city" || mood==="rain"?"rain":"clear"):choice;
  const skyline=style==="city" || mood==="midnight";
  const ambient=weather==="rain" || weather==="drizzle"?weather:
    style==="match"?"match":skyline?"city":mood==="morning"?"morning":"breeze";
  return {weather,skyline,ambient};
}

export const topics={
  football:["Barcelona & Messi","Barcelona & Messi"],
  games:["Waktu bermain","Gaming"],
  anime:["Di rak manga","On the manga shelf"],
  films:["Di balik topeng","Behind the mask"],
  records:["Di pemutar musik","On the record player"],
  learning:["Catatan belajar","Learning notes"],
  ticket:["Tiket impian","Dream ticket"],
};
export const notes={
  football:{id:"Kalau hanya boleh menggantung satu jersey di kursi ini, saya pilih jersey biru dan merah dengan nama Messi dan angka 10 di punggung.",en:"If I could hang one shirt over this chair, it would be blue and red, with Messi and a 10 on the back."},
  games:{id:"Setelah menutup laptop, saya suka bermain game. Itu sebabnya ada gamepad di meja ini. Coba tekan saat menjelajah studio.",en:"I like playing games after closing the laptop. That’s why there’s a controller on this desk. Try pressing it in the studio."},
  anime:{id:"Attack on Titan, Frieren, Steins;Gate, dan Oregairu berbagi satu rak. Jam tabung di sebelahnya juga punya hubungan dengan salah satu cerita itu.",en:"Attack on Titan, Frieren, Steins;Gate and Oregairu share a shelf. The tube clock has a connection to one of those stories, too."},
  films:{id:"Saya suka Spider-Man versi Andrew Garfield dan dunia Spider-Verse. Kamera di rak dan laba-laba kecil di atas monitor jadi pengingat dua versi favorit saya.",en:"I love Andrew Garfield’s Spider-Man and the world of Spider-Verse. The camera on the shelf and the little spider above the monitor are nods to both."},
  records:{id:"Untuk sore yang tenang, coba Jendela Sore. Saat lampu kota menyala, putar I Really Want to Stay at Your House. Untuk suasana yang lebih dramatis, ada Lumière.",en:"Try Jendela Sore for a quiet afternoon. When the city lights come on, put on I Really Want to Stay at Your House. For something more dramatic, there’s Lumière."},
  learning:{id:"Di laci proyek, saya menyimpan hasil kerja sekaligus prosesnya. Pilih satu proyek untuk menelusuri masalah yang saya hadapi dan cara saya mengujinya.",en:"The project drawer holds both the work and the process. Pick a project to explore the problem I tackled and how I tested it."},
  ticket:{id:"Tiket Camp Nou ini saya bayangkan sebagai suvenir untuk sebuah mimpi. Di album kamera ada kartu pos stadion dengan warna kesebelasan favorit saya.",en:"This imaginary Camp Nou ticket is a souvenir of a dream. There’s a stadium postcard in the camera album in my favourite team’s colours."},
};
export function notebookPages(settings,en){
  return Object.entries(topics).flatMap(([key,label])=>{
    const row=settings.afterHours[key];
    const body=(en?row.en:row.id)?.trim();
    return body?[{key,label:label[en?1:0],body}]:[];
  });
}
