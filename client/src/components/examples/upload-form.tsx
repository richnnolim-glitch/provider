import { UploadForm } from "../upload-form";

export default function UploadFormExample() {
  const handleUpload = (data: { provider: string; country: string; app: string; numbers: string[] }) => {
    console.log("Upload data:", data);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <UploadForm onUpload={handleUpload} />
    </div>
  );
}
