import { createContext } from 'react'

/**
 * Objeto de contexto puro, separado dos componentes.
 *
 * Manter o `createContext` em um arquivo sem componentes evita o aviso de
 * Fast Refresh ("only-export-components") e permite que tanto o provider
 * quanto o hook importem o mesmo contexto sem dependência circular.
 */
export const AuthContext = createContext(null)
