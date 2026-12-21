import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EmpresaProvider, useEmpresa } from '../context/EmpresaContext';
import { EN_CURSO, FINALES } from '../utils/estados';
import BarraPestanas from '../components/empresa/BarraPestanas';
import InicioScreen from '../screens/empresa/InicioScreen';
import ViajesScreen from '../screens/empresa/ViajesScreen';
import AlertasScreen from '../screens/empresa/AlertasScreen';
import MasScreen from '../screens/empresa/MasScreen';
import EnCursoScreen from '../screens/empresa/EnCursoScreen';
import AsignarViajeScreen from '../screens/empresa/AsignarViajeScreen';
import ViajeScreen from '../screens/empresa/ViajeScreen';
import ConductoresScreen from '../screens/empresa/ConductoresScreen';
import ConductorScreen from '../screens/empresa/ConductorScreen';
import InvitarScreen from '../screens/empresa/InvitarScreen';
import LugaresScreen from '../screens/empresa/LugaresScreen';
import LugarScreen from '../screens/empresa/LugarScreen';
import SeriesScreen from '../screens/empresa/SeriesScreen';
import SerieScreen from '../screens/empresa/SerieScreen';
import EquipoScreen from '../screens/empresa/EquipoScreen';
import MiembroScreen from '../screens/empresa/MiembroScreen';
import DatosEmpresaScreen from '../screens/empresa/DatosEmpresaScreen';
import HistorialPermisosScreen from '../screens/empresa/HistorialPermisosScreen';
import MisDatosScreen from '../screens/empresa/MisDatosScreen';
import PerfilScreen from '../screens/empresa/PerfilScreen';
import FinanzasViajeScreen from '../screens/empresa/FinanzasViajeScreen';
import PrecioPagadoScreen from '../screens/empresa/PrecioPagadoScreen';
import ProductosScreen from '../screens/empresa/ProductosScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// «Asignar» no tiene pantalla propia: abre el alta de viaje sobre las pestañas
const SinPantalla = () => null;
// Activos: lo que está andando y lo que falta hacer de hoy en adelante
const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const activo = (v) => EN_CURSO.includes(v.estado) || (!FINALES.includes(v.estado) && new Date(v.fecha_programada) >= hoy0());

// Pestañas de la empresa (diseño de celular dic-2026):
// Inicio · Viajes · Asignar · En curso · Más. Series, lugares, conductores,
// equipo y perfil viven en Más; las alertas, en la campanita de Inicio.
// Sin VER_VIAJES no hay Viajes ni En curso; sin GESTIONAR_VIAJES no hay Asignar.
function Pestanas() {
  const { puede, viajes } = useEmpresa();
  const ve = puede('VER_VIAJES');
  const gestiona = puede('GESTIONAR_VIAJES');
  const marcas = {
    Viajes: (viajes ?? []).filter(activo).length,
    EnCurso: (viajes ?? []).some((v) => EN_CURSO.includes(v.estado)),
  };
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <BarraPestanas {...props} marcas={marcas} />}>
      <Tab.Screen name="Inicio" component={InicioScreen} />
      {ve ? <Tab.Screen name="Viajes" component={ViajesScreen} /> : null}
      {gestiona ? <Tab.Screen
        name="Asignar"
        component={SinPantalla}
        listeners={({ navigation }) => ({
          tabPress: (e) => { e.preventDefault(); navigation.navigate('AsignarViaje'); },
        })}
      /> : null}
      {ve ? <Tab.Screen name="EnCurso" component={EnCursoScreen} /> : null}
      <Tab.Screen name="Mas" component={MasScreen} />
    </Tab.Navigator>
  );
}

// Detalles y formularios van sobre las pestañas, sin barra abajo: la acción
// principal ocupa ese lugar.
export default function PymeStack() {
  return (
    <EmpresaProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Pestanas" component={Pestanas} />
        <Stack.Screen name="AsignarViaje" component={AsignarViajeScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Viaje" component={ViajeScreen} />
        <Stack.Screen name="Alertas" component={AlertasScreen} />
        <Stack.Screen name="Conductores" component={ConductoresScreen} />
        <Stack.Screen name="Conductor" component={ConductorScreen} />
        <Stack.Screen name="Invitar" component={InvitarScreen} />
        <Stack.Screen name="Lugares" component={LugaresScreen} />
        <Stack.Screen name="Lugar" component={LugarScreen} />
        <Stack.Screen name="Series" component={SeriesScreen} />
        <Stack.Screen name="Serie" component={SerieScreen} />
        <Stack.Screen name="Equipo" component={EquipoScreen} />
        <Stack.Screen name="Miembro" component={MiembroScreen} />
        <Stack.Screen name="DatosEmpresa" component={DatosEmpresaScreen} />
        <Stack.Screen name="HistorialPermisos" component={HistorialPermisosScreen} />
        <Stack.Screen name="Perfil" component={PerfilScreen} />
        <Stack.Screen name="MisDatos" component={MisDatosScreen} />
        <Stack.Screen name="FinanzasViaje" component={FinanzasViajeScreen} />
        <Stack.Screen name="PrecioPagado" component={PrecioPagadoScreen} />
        <Stack.Screen name="Productos" component={ProductosScreen} />
      </Stack.Navigator>
    </EmpresaProvider>
  );
}
