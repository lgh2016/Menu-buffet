export default function Copyright({ dark = false }) {
  return (
    <p className={`mt-4 px-4 text-center font-sans text-xs leading-5 ${dark ? "text-stone-300" : "text-azul"}`}>
      © {new Date().getFullYear()} Los Andariegos Buffet Mar y Tierra. Todos los derechos reservados.
    </p>
  );
}
