# Werbox — botón Vender y aviso de registro

Este paquete contiene un componente React que abre una ventana grande al pulsar **Vender**.
La ventana invita a crear una cuenta de vendedor y ofrece un botón para continuar al registro.

## Archivos
- `src/components/SellerRegistrationPrompt.jsx`
- `src/styles/SellerRegistrationPrompt.css`

## Instalación
Copia los dos archivos a las rutas indicadas dentro de tu proyecto React.

## Integración rápida
Importa el componente en el lugar donde actualmente aparece el botón Vender:

```jsx
import SellerRegistrationPrompt from "./components/SellerRegistrationPrompt";

export default function HeaderActions() {
  return (
    <div>
      <SellerRegistrationPrompt registerUrl="/registro-vendedor" />
    </div>
  );
}
```

## Conectar con el registro real
Por defecto, el botón **Crear cuenta de vendedor** navega a `/registro-vendedor`.
Si la ruta de registro de tu proyecto tiene otro nombre, cambia `registerUrl`.

Si utilizas React Router, puedes conectar tu propia navegación:

```jsx
<SellerRegistrationPrompt onRegister={() => navigate("/registro-vendedor")} />
```

En ese caso, importa el componente y define `navigate` desde `useNavigate()`.

## Importante
- Este componente crea el aviso y la interacción visual; no crea por sí mismo el sistema de registro ni la base de datos de vendedores.
- El enlace `/login` del texto “Inicia sesión” debe ajustarse si la ruta de acceso de tu proyecto es distinta.
- Sustituye el botón Vender antiguo por este componente en el encabezado. No dejes ambos botones visibles.
- Comprueba la ruta final de registro antes de publicar.
