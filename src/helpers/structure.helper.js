import structConfig from "@/config/structure.json"

export function structureHelper() {
  //Retourne le contenu brut du fichier structure
  function getBaseStructure() {
    return structConfig
  }

  function log(data) {
    if (import.meta.env.VITE_USE_STRUCTURE_VERBOSE == "true") {
      console.log(data)
    }
  }

  /*
    Obtiens la structure modifiée et compilée en fonction des droits
    permissions : permissions du role, compilées via les méthodes de auth
    allPermission : optionnel, toutes permissions existantes, compilées par les méthodes de auth
    */
  function getCompiledStructure(permissions, allPermissions = null) {
    //Récupération de la structure de base
    let structure = structuredClone(getBaseStructure())

    //Structure de base de ce qui va être analysé
    var compiledStructure = {
      routes: {},
      childrenRoutes: {},
      allwaysallowedRoutes: import.meta.env.VITE_USE_STRUCTURE_ROUTES_ALLWAYSALLOWED.split(","),
    }

    //Analyse des items level 1
    for (const item of structure) {
      compiledStructure = analyseItem(item, permissions, compiledStructure, null, allPermissions)
    }

    return compiledStructure
  }

  /*
    Analyse un item du fichier de structure
    item : item du fichier
    permissions : permissions du role
    compiledStructure : structure en train d'être compilée, pour récursif
    parent : élément parent
    allPermissions : optionnel, toutes permissions existantes
    */
  function analyseItem(item, permissions, compiledStructure, parent = null, allPermissions = null) {
    //Déterminer les méthodes disponibles pour l'item de menu
    if (item.methods.includes("*")) {
      item.methods = ["read", "create", "update", "delete"]
    } else if (!item.methods.includes("read")) {
      item.methods.push("read")
    }

    //méthodes autorisées
    item.access = {}

    //Données consolidées
    item.computed = {}

    //Initialisation des méthodes dispo sur l'item
    for (const method of item.methods) {
      item.computed[method] = {}
    }

    //Par défaut, accès granted par méthode
    for (const method of item.methods) {
      item.access[method] = true
    }

    //Si élément enfant d'un parent
    if (parent) {
      item.level = parent.level + 1
      item.parent = parent.route
      //item.route = parent.route+"_"+item.route
      item.menu = false
    } else {
      item.level = 0
      item.menu = true
    }

    //Détermination des accès relativement aux permissions CRUD
    if (item.api) {
      //Si lié à un crud
      if (item.api.crud) {
        if (item.methods.includes("read")) {
          let r = hasCRUDAccess(item.api.crud, "read", permissions, allPermissions)
          item.access.read = r.succes
          if (r.permissions) {
            item.computed.read = r.permissions
          }
        }
        if (item.methods.includes("create")) {
          let r = hasCRUDAccess(item.api.crud, "create", permissions, allPermissions)
          item.access.create = r.succes
          if (r.permissions) {
            item.computed.create = r.permissions
          }
        }
        if (item.methods.includes("update")) {
          let r = hasCRUDAccess(item.api.crud, "update", permissions, allPermissions)
          item.access.update = r.succes
          if (r.permissions) {
            item.computed.update = r.permissions
          }
        }
        if (item.methods.includes("delete")) {
          let r = hasCRUDAccess(item.api.crud, "delete", permissions, allPermissions)
          item.access.delete = r.succes
          if (r.permissions) {
            item.computed.delete = r.permissions
          }
        }
      }
      //Lié à des droits spécifiques en lecture
      if (item.api.read) {
        let r = hasAccess(item.api.read, permissions, item.access.read, allPermissions)
        item.access.read = r.succes
        if (r.permissions) {
          item.computed.read = { ...item.computed.read, ...r.permissions }
        }
      }
      //lié à des droits spécifiques en création
      if (item.api.create && item.methods.includes("create")) {
        let r = hasAccess(item.api.create, permissions, item.access.create, allPermissions)
        item.access.create = r.succes
        if (r.permissions) {
          item.computed.create = { ...item.computed.create, ...r.permissions }
        }
      }
      //lié à des droits spécifiques en mise à jour
      if (item.api.update && item.methods.includes("update")) {
        let r = hasAccess(item.api.update, permissions, item.access.update, allPermissions)
        item.access.update = r.succes
        if (r.permissions) {
          item.computed.update = { ...item.computed.update, ...r.permissions }
        }
      }
      //lié à des droits spécifiques en suppression
      if (item.api.delete && item.methods.includes("delete")) {
        let r = hasAccess(item.api.delete, permissions, item.access.delete, allPermissions)
        item.access.delete = r.succes
        if (r.permissions) {
          item.computed.delete = { ...item.computed.delete, ...r.permissions }
        }
      }
      //La gestion des droits de l'item est possible via l'interface et modifie les permissions suivantes
      if (item.api.linked) {
        if (Array.isArray(item.api.linked)) {
          //Cas classique (depreciated)
          for (const link of item.api.linked) {
            let permToLink = []
            let parts = link.split(":")
            if (parts.length == 1) {
              //cas CRUD
              permToLink.push({ uid: link + ":GET", method: "read" })
              permToLink.push({ uid: link + "/{uid}:GET", method: "read" })
              permToLink.push({ uid: link + ":POST", method: "create" })
              permToLink.push({ uid: link + "/{uid}:PUT", method: "update" })
              permToLink.push({ uid: link + "/{uid}:DELETE", method: "delete" })
            } else {
              //Cas classique
              if (parts[1] == "XGET") {
                permToLink.push({ uid: parts[0] + ":GET", method: "read" })
                permToLink.push({ uid: parts[0] + "/{uid}:GET", method: "read" })
              } else {
                if (parts[1] == "POST") {
                  permToLink.push({ uid: link, method: "create" })
                } else if (parts[1] == "PUT") {
                  permToLink.push({ uid: link, method: "update" })
                } else if (parts[1] == "DELETE") {
                  permToLink.push({ uid: link, method: "delete" })
                } else {
                  permToLink.push({ uid: link, method: "read" })
                }
              }
            }
            for (const p of permToLink) {
              if (item.computed.create && item.computed.create[p.uid] && p.method == "create") {
                item.computed.create[p.uid].linked = true
              }
              if (item.computed.read && item.computed.read[p.uid] && p.method == "read") {
                item.computed.read[p.uid].linked = true
              }
              if (item.computed.update && item.computed.update[p.uid] && p.method == "update") {
                item.computed.update[p.uid].linked = true
              }
              if (item.computed.delete && item.computed.delete[p.uid] && p.method == "delete") {
                item.computed.delete[p.uid].linked = true
              }
            }
          }
        } else {
          let methods = ["read", "update", "delete", "create", "crud"]
          for (const method of methods) {
            if (item.api.linked[method]) {
              for (const i in item.api.linked[method]) {
                let link = item.api.linked[method][i]
                let parts = link.split(":")
                if (parts.length == 1) {
                  if (method == "crud") {
                    item.computed["read"][link + ":GET"].linked = true
                    item.computed["read"][link + "/{uid}:GET"].linked = true
                    item.computed["create"][link + ":POST"].linked = true
                    item.computed["update"][link + "/{uid}:PUT"].linked = true
                    item.computed["delete"][link + "/{uid}:DELETE"].linked = true
                  } else {
                    item.computed[method][link + ":GET"].linked = true
                    item.computed[method][link + "/{uid}:GET"].linked = true
                    item.computed[method][link + ":POST"].linked = true
                    item.computed[method][link + "/{uid}:PUT"].linked = true
                    item.computed[method][link + "/{uid}:DELETE"].linked = true
                  }
                } else {
                  if (parts[1] == "XGET") {
                    item.computed[method][parts[0] + ":GET"].linked = true
                    item.computed[method][parts[0] + "/{uid}:GET"].linked = true
                  } else {
                    item.computed[method][link].linked = true
                  }
                }
              }
            }
          }
        }
      }
    }

    //Cas spécifique pour les items permettant de gérer des droits mais n'ayant pas de route d'interface
    if (!item.route && item.api && item.api.crud) {
      item.route = "{dummy}_" + item.api.crud
      item.menu = false
    }

    //Calcul des routes dépendantes (en fonction des méthodes)
    if (item.route) {
      compiledStructure["routes"][item.route] = item
      let baseRoute = item.route
      if (
        import.meta.env.VITE_USE_STRUCTURE_STANDARD_ROUTE_USEPLURAL == "true" &&
        baseRoute.charAt(baseRoute.length - 1) == "s" &&
        baseRoute.charAt(baseRoute.length - 2) != "s"
      ) {
        baseRoute = baseRoute.slice(0, baseRoute.length - 1)
        if (baseRoute.slice(-2) == "ie") {
          baseRoute = baseRoute.slice(0, baseRoute.length - 2) + "y"
        }
      }
      for (const method of item.methods) {
        if (method == "create") {
          compiledStructure["childrenRoutes"][
            baseRoute + import.meta.env.VITE_USE_STRUCTURE_STANDARD_ROUTE_CREATE
          ] = { route: item.route, method: "create" }
        } else if (method == "read") {
          compiledStructure["childrenRoutes"][
            item.route + import.meta.env.VITE_USE_STRUCTURE_STANDARD_ROUTE_LIST
          ] = { route: item.route, method: "read" }
          compiledStructure["childrenRoutes"][baseRoute] = { route: item.route, method: "read" }
          compiledStructure["childrenRoutes"][
            baseRoute + import.meta.env.VITE_USE_STRUCTURE_STANDARD_ROUTE_SHOW
          ] = { route: item.route, method: "read" }
        } else if (method == "update") {
          compiledStructure["childrenRoutes"][
            baseRoute + import.meta.env.VITE_USE_STRUCTURE_STANDARD_ROUTE_UPDATE
          ] = { route: item.route, method: "update" }
        }
      }
    }

    //Récursif
    if (item.children) {
      for (const child of item.children) {
        compiledStructure = analyseItem(child, permissions, compiledStructure, item, allPermissions)
      }
    }

    return compiledStructure
  }

  //Détermine les droits d'accès dans le cas d'un CRUD
  function hasCRUDAccess(crud, method, availablePermissions, allPermissions = null) {
    let requiredPermissions = []
    requiredPermissions.push(crud + ":GET")
    requiredPermissions.push(crud + "/{uid}:GET")
    if (method == "create") {
      requiredPermissions.push(crud + ":POST")
    } else if (method == "update") {
      requiredPermissions.push(crud + "/{uid}:PUT")
    } else if (method == "delete") {
      requiredPermissions.push(crud + "/{uid}:DELETE")
    }
    return hasAccess(requiredPermissions, availablePermissions, true, allPermissions)
  }

  //Détermine un droit d'accès
  function hasAccess(
    requiredPermissions,
    availablePermissions,
    previousResponse = true,
    allPermissions = null
  ) {
    let out = { succes: null }
    out["permissions"] = {}

    let consolidatedRequiredPermissions = []
    for (const permission of requiredPermissions) {
      var addPerm = analysePermission(permission)
      for (const p of addPerm) {
        consolidatedRequiredPermissions.push(p)
      }
    }

    let response = previousResponse
    for (const permission of consolidatedRequiredPermissions) {
      if (!Object.keys(availablePermissions).includes(permission.uid)) {
        out["permissions"][permission.uid] = { acces: false }
        response = false

        //Si le dictionnaire des permissions est fourni, on regarde si la permission nécessaire existe
        if (permission.permission) {
          if (
            allPermissions &&
            !Object.keys(allPermissions["permissions"]).includes(permission.permissionUid)
          ) {
            out["permissions"][permission.uid]["notexists"] = true
          }
        } else {
          if (allPermissions && !Object.keys(allPermissions["routes"]).includes(permission.uid)) {
            out["permissions"][permission.uid]["notexists"] = true
          }
        }
      } else {
        out["permissions"][permission.uid] = { acces: true }
      }
    }

    out.succes = response
    return out
  }

  function analysePermission(permission) {
    let res = []
    let parts = permission.split(":")
    if (parts[1] == "PERMISSION") {
      res.push({ uid: permission, permission: true, permissionUid: parts[0] })
    } else if (parts[1] == "XGET") {
      res.push({ uid: parts[0] + ":GET", permission: false })
      res.push({ uid: parts[0] + "/{uid}:GET", permission: false })
    } else {
      res.push({ uid: permission, permission: false })
    }
    return res
  }

  return { getBaseStructure, getCompiledStructure, log }
}
