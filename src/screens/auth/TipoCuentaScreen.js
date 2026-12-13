import React, { useState, useCallback } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Pantalla, Titulo, Bajada, Opcion, Boton } from '../../components/ui';

// El botón dice qué cuenta se crea (el rol no cambia después del registro).
export default function TipoCuentaScreen({ navigation }) {
  const [tipo, setTipo] = useState('EMPRESA');
  const { setRolEnAlta, registroToken, logout } = useAuth();
  // Al volver a esta pantalla el tema vuelve al de la entrada
  useFocusEffect(useCallback(() => { setRolEnAlta(null); }, [setRolEnAlta]));

  return (
    <Pantalla
      // Con el alta por Google, volver es no seguir: se cierra esa sesión
      onVolver={registroToken ? () => { logout(); navigation.goBack(); } : () => navigation.goBack()}
      pie={
        <Boton
          titulo={tipo === 'EMPRESA' ? 'Crear cuenta de empresa' : 'Crear cuenta de conductor'}
          onPress={() => {
            setRolEnAlta(tipo === 'EMPRESA' ? 'CLIENTE' : 'CONDUCTOR');
            navigation.navigate(tipo === 'EMPRESA' ? 'RegistroEmpresa' : 'RegistroConductor');
          }}
        />
      }
    >
      <Titulo>{registroToken ? 'Completá tu registro' : '¿Cómo vas a usar Fleter?'}</Titulo>
      {registroToken ? (
        <Bajada>Entraste con {registroToken.email} y te falta terminar el registro en Fleter. Elegí cómo la vas a usar y completá tus datos.</Bajada>
      ) : null}
      <View style={{ gap: 12, marginTop: 24 }} accessibilityRole="radiogroup">
        <Opcion
          icono="office-building-outline"
          titulo="Trabajo en una empresa"
          descripcion="Cargo los viajes, se los asigno a nuestros conductores y los sigo en vivo."
          seleccionada={tipo === 'EMPRESA'}
          onPress={() => setTipo('EMPRESA')}
        />
        <Opcion
          icono="steering"
          titulo="Soy conductor"
          descripcion="Recibo los viajes de las empresas con las que trabajo y los hago con la app. Es gratis."
          seleccionada={tipo === 'CONDUCTOR'}
          onPress={() => setTipo('CONDUCTOR')}
        />
      </View>
    </Pantalla>
  );
}
