export default function WerboxLogo({ claro = false, height = 36 }) {
  return (
    <img
      src={claro ? "/werbox-logo-claro.png" : "/werbox-logo-horizontal.png"}
      alt="Werbox"
      style={{ height, width: "auto", maxWidth: "100%", objectFit: "contain", display: "block" }}
    />
  )
}
