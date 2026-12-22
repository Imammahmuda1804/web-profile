async function request(path, options) {
  const response = await fetch(`/api/admin/${path}`, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Permintaan gagal. Coba lagi.");
  return body;
}

export function loadAdminPortfolio() {
  return request("portfolio", { cache: "no-store" });
}

export function writeAdminPortfolio({ portfolio, revision }, method = "PUT") {
  return request("portfolio", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ portfolio, revision }),
  });
}

export function uploadAdminImage(file) {
  const body = new FormData();
  body.set("file", file);
  return request("images", { method: "POST", body });
}

export function uploadCv(file) {
  const body = new FormData();
  body.set("file", file);
  return request("cv", { method: "POST", body });
}

export function uploadStudioTrack(file) {
  const body=new FormData();
  body.set("file",file);
  return request("music",{method:"POST",body});
}

export const loadStudioReport=()=>request("portfolio?studio=1",{cache:"no-store"});
export const loadStudioVersion=revision=>request("portfolio?restore="+encodeURIComponent(revision),{cache:"no-store"});

export function logoutAdmin() {
  return request("logout", { method: "POST" });
}
