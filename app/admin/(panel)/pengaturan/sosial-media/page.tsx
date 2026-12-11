
import SettingForm from "../_components/SettingForm";

export default function SosialMediaPage() {
  return (
    <SettingForm
      title="Sosial Media"
      description="Kelola tautan media sosial resmi florist."
      fields={[
        {
          key: "social_instagram",
          label: "Instagram",
          type: "url",
          placeholder: "https://instagram.com/namatoko",
        },
        {
          key: "social_tiktok",
          label: "TikTok",
          type: "url",
          placeholder: "https://tiktok.com/@namatoko",
        },
        {
          key: "social_facebook",
          label: "Facebook",
          type: "url",
          placeholder: "https://facebook.com/namatoko",
        },
      ]}
    />
  );
}
