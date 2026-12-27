
export default function GalleryPage() {
  const galleryUrl = `${import.meta.env.BASE_URL}gallery/index.html`;

  return (
    <div
      style={{
        width: '100%',
        minHeight: '640px',
        height: 'min(88vh, 900px)',
        overflow: 'hidden',
        background: '#080d17',
      }}
    >
      <iframe
        title="Gandhaar Cinematic Gallery"
        src={galleryUrl}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          border: 'none',
        }}
        loading="lazy"
      />
    </div>
  );
}
