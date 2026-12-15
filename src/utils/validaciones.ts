// Reglas de validación compartidas por todos los formularios.
// Cada función devuelve el mensaje de error, o null si el valor es correcto.

const SIGLAS_DEPARTAMENTOS = ['LP', 'CB', 'SC', 'OR', 'PT', 'TJ', 'CH', 'BE', 'PD'];

export const validarNombre = (valor: string): string | null => {
  const texto = valor.trim().replace(/\s+/g, ' ');
  if (!texto) return 'El nombre es obligatorio.';
  if (texto.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  if (texto.length > 60) return 'El nombre no puede tener más de 60 caracteres.';
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto)) return 'El nombre solo puede contener letras y espacios.';
  if (texto.split(' ').length < 2) return 'Escribe nombre y apellido.';
  return null;
};

export const validarCI = (valor: string): string | null => {
  const texto = valor.trim().toUpperCase().replace(/\s+/g, ' ');
  if (!texto) return 'La C.I. es obligatoria.';
  const coincide = texto.match(/^(\d{6,8})\s?([A-Z]{2})$/);
  if (!coincide) return 'La C.I. debe tener de 6 a 8 números y la sigla del departamento (ej: 8452190 LP).';
  if (!SIGLAS_DEPARTAMENTOS.includes(coincide[2])) return 'La sigla del departamento no es válida (ej: LP, CB, SC).';
  return null;
};

// El teléfono es opcional: si está vacío no hay error
export const validarTelefono = (valor: string): string | null => {
  const numeros = valor.replace(/[\s-]/g, '');
  if (!numeros) return null;
  if (!/^\d+$/.test(numeros)) return 'El teléfono solo puede contener números.';
  if (!/^[67]\d{7}$/.test(numeros)) return 'El celular debe tener 8 dígitos y empezar con 6 o 7.';
  return null;
};

export const validarCorreo = (valor: string): string | null => {
  const texto = valor.trim();
  if (!texto) return 'El correo es obligatorio.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto)) return 'Escribe un correo válido (ej: nombre@correo.com).';
  return null;
};

export const validarPassword = (valor: string): string | null => {
  if (!valor) return 'La contraseña es obligatoria.';
  if (valor.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
  if (!/[A-Za-z]/.test(valor) || !/\d/.test(valor)) return 'La contraseña debe incluir letras y números.';
  return null;
};

// Fortaleza visual de la contraseña (débil, intermedia o fuerte)
export const calcularFuerza = (pass: string) => {
  if (!pass) return null;
  let score = 0;
  if (pass.length >= 6) score++;
  if (pass.length >= 10) score++;
  if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;

  if (score <= 1) return { label: 'Débil', color: '#ef4444', width: '33%' };
  if (score <= 3) return { label: 'Intermedio', color: '#f59e0b', width: '66%' };
  return { label: 'Fuerte', color: '#22c55e', width: '100%' };
};