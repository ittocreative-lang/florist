
import SettingForm from "../_components/SettingForm";

export default function FooterPage() {
  return (
    <SettingForm
      title="Footer Website"
      description="Atur informasi yang ditampilkan pada bagian bawah website."
      fields={[
        {
          key: "footer_text",
          label: "Deskripsi Footer",
          type: "textarea",
          rows: 5,
          placeholder:
            "Terima kasih telah mempercayakan momen spesial Anda kepada kami.",
        },
        {
          key: "store_address",
          label: "Alamat Toko",
          type: "textarea",
          rows: 3,
        },
        {
          key: "store_phone",
          label: "Nomor Telepon",
          type: "tel",
          placeholder: "081234567890",
        },
        {
          key: "store_email",
          label: "Email",
          type: "email",
          placeholder: "email@tokoflorist.com",
        },
      ]}
    />
  );
}
