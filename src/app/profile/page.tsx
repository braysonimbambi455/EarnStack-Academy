"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  background: "#fff",
  color: "#0f172a",
  fontSize: 15,
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 14,
  fontWeight: 600,
  color: "#334155",
  marginBottom: 8,
};

const hintStyle: React.CSSProperties = {
  fontSize: 12.5,
  color: "#94a3b8",
  margin: "6px 0 0",
};

const cardStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 24,
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const COUNTRIES = [
  "Argentina", "Australia", "Bangladesh", "Brazil", "Canada", "China", "DR Congo",
  "Egypt", "Ethiopia", "France", "Germany", "Ghana", "India", "Indonesia", "Ireland",
  "Italy", "Japan", "Kenya", "Mexico", "Morocco", "Netherlands", "Nigeria", "Pakistan",
  "Philippines", "Poland", "Portugal", "Russia", "Saudi Arabia", "South Africa",
  "South Korea", "Spain", "Sri Lanka", "Sweden", "Tanzania", "Thailand", "Turkey",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States",
  "Vietnam", "Zambia", "Zimbabwe",
];

function splitList(value: string | null | undefined): string[] {
  return (value || "").split(",").map((s) => s.trim()).filter(Boolean);
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?"
  );
}

function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 512;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

function ChipsInput({
  id,
  label,
  hint,
  values,
  setValues,
  placeholder,
}: {
  id: string;
  label: string;
  hint: string;
  values: string[];
  setValues: (v: string[]) => void;
  placeholder: string;
}) {
  const [text, setText] = useState("");

  function add() {
    const item = text.trim().replace(/,$/, "");
    if (!item) return;
    if (values.some((v) => v.toLowerCase() === item.toLowerCase())) {
      setText("");
      return;
    }
    if (values.length >= 12) {
      setText("");
      return;
    }
    setValues([...values, item]);
    setText("");
  }

  return (
    <div>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      {!!values.length && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          {values.map((v) => (
            <span
              key={v}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#e9eef3",
                color: "#153b65",
                fontSize: 13,
                fontWeight: 600,
                padding: "5px 8px 5px 12px",
                borderRadius: 999,
              }}
            >
              {v}
              <button
                type="button"
                aria-label={`Remove ${v}`}
                onClick={() => setValues(values.filter((x) => x !== v))}
                style={{ background: "none", border: "none", color: "#64748b", fontWeight: 800, cursor: "pointer", padding: "0 2px", fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          style={inputStyle}
        />
        <button
          type="button"
          onClick={add}
          style={{ background: "#153b65", color: "#fff", fontWeight: 600, fontSize: 14, padding: "0 18px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "inherit", flexShrink: 0 }}
        >
          Add
        </button>
      </div>
      <p style={hintStyle}>{hint}</p>
    </div>
  );
}

export default function Profile() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [accountEmail, setAccountEmail] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [memberSince, setMemberSince] = useState<string | null>(null);

  const [msg, setMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem("user");
    const e = localStorage.getItem("email") || "";
    if (!u) { router.push("/login"); return; }
    setAccountEmail(e);
    setEmail(e);
    setFullName(u);
    setProfileImage(localStorage.getItem("avatar"));

    if (!e) return;
    fetch(`/api/profile?email=${encodeURIComponent(e)}`)
      .then((r) => r.json().catch(() => ({})))
      .then((d) => {
        if (d.ok && d.profile) {
          const p = d.profile;
          setFullName(p.fullName || p.name || u);
          setUsername(p.username || "");
          setEmail(p.email || e);
          setAccountEmail(p.email || e);
          setCountry(p.country || "");
          setBio(p.bio || "");
          setInterests(splitList(p.interests));
          setHobbies(splitList(p.hobbies));
          setProfileImage(p.profileImage || null);
          if (p.createdAt) {
            setMemberSince(new Date(p.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }));
          }
        } else if (d.error) {
          setIsSuccess(false);
          setMsg("We could not load your saved profile. You can still fill in the form below and save.");
        }
      })
      .catch(() => {
        setIsSuccess(false);
        setMsg("We could not load your saved profile. You can still fill in the form below and save.");
      });
  }, [router]);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setIsSuccess(false);
      setMsg("Please choose an image file for your profile photo.");
      return;
    }
    try {
      const dataUrl = await resizeImage(file);
      setProfileImage(dataUrl);
      setIsSuccess(false);
      setMsg("Photo selected. Click Save Changes to keep it.");
    } catch {
      setIsSuccess(false);
      setMsg("Could not read that image. Please try a different photo.");
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const r = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: accountEmail,
          newEmail: email.trim(),
          fullName: fullName.trim(),
          username: username.trim().toLowerCase() || null,
          country: country.trim() || null,
          bio: bio.trim() || null,
          interests: interests.join(", ") || null,
          hobbies: hobbies.join(", ") || null,
          profileImage,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok && d.profile) {
        const p = d.profile;
        setAccountEmail(p.email);
        setEmail(p.email);
        localStorage.setItem("user", p.fullName || p.name);
        localStorage.setItem("email", p.email);
        if (p.profileImage) localStorage.setItem("avatar", p.profileImage);
        else localStorage.removeItem("avatar");
        setIsSuccess(true);
        setMsg("Profile updated!");
      } else {
        setIsSuccess(false);
        setMsg(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setIsSuccess(false);
      setMsg("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const previewName = fullName.trim() || "Your name";

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 20px 72px" }}>
      <a
        href="/dashboard"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          background: "#fff",
          border: "1px solid #e2e8f0",
          color: "#153b65",
          fontWeight: 700,
          fontSize: 14,
          padding: "9px 18px",
          borderRadius: 999,
          textDecoration: "none",
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          marginBottom: 24,
        }}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Dashboard
      </a>
      <a href="/settings" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: "1px solid #e2e8f0", color: "#153b65", fontWeight: 700, fontSize: 14, padding: "9px 18px", borderRadius: 999, textDecoration: "none", boxShadow: "0 1px 2px rgba(0,0,0,0.05)", marginBottom: 24, marginLeft: 8 }} className="es-btn">
        Settings
      </a>
      <h1 style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", margin: "0 0 8px", letterSpacing: "-0.5px" }}>Edit Profile</h1>
      <p style={{ color: "#64748b", fontSize: 15.5, margin: "0 0 32px", maxWidth: 640 }}>
        Add your details below. Your full name will appear on your certificates when you complete a course.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 24, alignItems: "start" }}>
        <aside style={{ ...cardStyle, padding: 32, textAlign: "center" }}>
          {profileImage ? (
            <img src={profileImage} alt={previewName} style={{ width: 124, height: 124, borderRadius: "50%", objectFit: "cover", display: "block", margin: "0 auto 16px", border: "4px solid #e9eef3" }} />
          ) : (
            <span style={{ width: 124, height: 124, borderRadius: "50%", background: "#153b65", color: "#cba96d", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 44, margin: "0 auto 16px", border: "4px solid #e9eef3" }}>
              {initials(previewName)}
            </span>
          )}
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: "0 0 4px" }}>{previewName}</h2>
          <p style={{ fontSize: 14, fontWeight: 600, color: "#cba96d", margin: "0 0 4px" }}>{username.trim() ? `@${username.trim().toLowerCase()}` : "@username"}</p>
          <p style={{ fontSize: 13.5, color: "#64748b", margin: "0 0 2px" }}>{email || "you@example.com"}</p>
          {country.trim() && <p style={{ fontSize: 13.5, color: "#475569", fontWeight: 500, margin: "0 0 8px" }}>{country.trim()}</p>}
          {bio.trim() && <p style={{ fontSize: 14, lineHeight: 1.65, color: "#334155", margin: "10px 0 16px" }}>{bio.trim()}</p>}

          {!!interests.length && (
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#94a3b8", margin: "0 0 10px" }}>INTERESTS</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {interests.map((v) => (
                  <span key={v} style={{ background: "#e9eef3", color: "#153b65", fontSize: 12.5, fontWeight: 600, padding: "5px 12px", borderRadius: 999 }}>{v}</span>
                ))}
              </div>
            </div>
          )}
          {!!hobbies.length && (
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 1, color: "#94a3b8", margin: "0 0 10px" }}>HOBBIES</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {hobbies.map((v) => (
                  <span key={v} style={{ background: "#f5f4f2", color: "#8a6d2f", border: "1px solid #e6dbc5", fontSize: 12.5, fontWeight: 600, padding: "5px 12px", borderRadius: 999 }}>{v}</span>
                ))}
              </div>
            </div>
          )}

          {memberSince && <p style={{ fontSize: 12.5, color: "#94a3b8", marginTop: 14 }}>Member since {memberSince}</p>}
        </aside>

        <section style={{ ...cardStyle, padding: 32 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              style={{ background: "#153b65", color: "#fff", fontWeight: 600, fontSize: 14, padding: "10px 20px", borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              Upload Photo
            </button>
            {profileImage && (
              <button
                type="button"
                onClick={() => { setProfileImage(null); setIsSuccess(false); setMsg("Photo removed. Click Save Changes to keep it removed."); }}
                style={{ background: "none", color: "#b91c1c", fontWeight: 600, fontSize: 14, border: "none", cursor: "pointer", fontFamily: "inherit" }}
              >
                Remove Photo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} style={{ display: "none" }} />
            <p style={{ ...hintStyle, margin: 0 }}>JPG or PNG. Your photo is resized automatically.</p>
          </div>

          <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label htmlFor="profile-fullname" style={labelStyle}>Full Name</label>
              <input id="profile-fullname" type="text" autoComplete="name" required placeholder="e.g. Jane Mary Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} style={inputStyle} />
              <p style={hintStyle}>This is the name that will appear on your certificates.</p>
            </div>

            <div>
              <label htmlFor="profile-username" style={labelStyle}>Username</label>
              <input
                id="profile-username"
                type="text"
                autoComplete="username"
                placeholder="e.g. janedoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                pattern="[A-Za-z0-9_.\-]{3,30}"
                title="3-30 characters: letters, numbers, dots, hyphens or underscores"
                style={inputStyle}
              />
              <p style={hintStyle}>3-30 characters: letters, numbers, dots, hyphens or underscores. Must be unique.</p>
            </div>

            <div>
              <label htmlFor="profile-email" style={labelStyle}>Email</label>
              <input id="profile-email" type="email" autoComplete="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
              <p style={hintStyle}>You log in with this email address.</p>
            </div>

            <div>
              <label htmlFor="profile-country" style={labelStyle}>Country</label>
              <input id="profile-country" type="text" list="earnstack-countries" placeholder="e.g. Kenya" value={country} onChange={(e) => setCountry(e.target.value)} style={inputStyle} />
              <datalist id="earnstack-countries">
                {COUNTRIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="profile-bio" style={labelStyle}>Bio</label>
              <textarea id="profile-bio" placeholder="Tell other learners a little about yourself..." rows={3} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} style={{ ...inputStyle, resize: "vertical" }} />
            </div>

            <ChipsInput
              id="profile-interests"
              label="Interests"
              hint="Add topics you are interested in, such as web development or freelancing, then press Add or Enter."
              values={interests}
              setValues={setInterests}
              placeholder="Add an interest..."
            />

            <ChipsInput
              id="profile-hobbies"
              label="Hobbies"
              hint="Add hobbies you enjoy outside learning, then press Add or Enter."
              values={hobbies}
              setValues={setHobbies}
              placeholder="Add a hobby..."
            />

            <button
              type="submit"
              disabled={saving}
              style={{ background: "#153b65", color: "#fff", fontWeight: 700, fontSize: 16, padding: "13px 28px", borderRadius: 999, border: "none", cursor: saving ? "wait" : "pointer", boxShadow: "0 10px 30px rgba(21,59,101,0.3)", fontFamily: "inherit", opacity: saving ? 0.7 : 1 }}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>

          {msg && (
            <p
              role={isSuccess ? "status" : "alert"}
              style={{
                marginTop: 20,
                background: isSuccess ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${isSuccess ? "#a7f3d0" : "#fecaca"}`,
                color: isSuccess ? "#065f34" : "#b91c1c",
                fontWeight: 500,
                fontSize: 14,
                padding: "12px 16px",
                borderRadius: 12,
              }}
            >
              {msg}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
