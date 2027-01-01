import features from "models/features.js";
import { InternalServerError } from "infra/errors.js";

const availableFeatures = new Set([
  ...features.anonymous,
  ...features.tester,
  ...features.curator,

  // Usadas só em `filterOutput`; nenhum papel precisa tê-las.
  "read:user:self",
  "read:status",

  // Convites desligados: as rotas existem, mas nenhum papel chega a elas.
  "create:invitation",
  "read:invitation",
  "read:invitation:all",
  "create:user",
]);

function can(user, feature, resource) {
  validateUser(user);
  validateFeature(feature);

  let authorized = false;

  if (user.features.includes(feature)) {
    authorized = true;
  }

  if (feature === "update:user" && resource) {
    authorized = false;

    if (user.id === resource.id || can(user, "update:user:others")) {
      authorized = true;
    }
  }

  return authorized;
}

function filterOutput(user, feature, resource) {
  validateUser(user);
  validateFeature(feature);
  validateResource(resource);

  if (feature === "read:user") {
    return {
      id: resource.id,
      username: resource.username,
      features: resource.features,
      created_at: resource.created_at,
      updated_at: resource.updated_at,
    };
  }

  if (feature === "read:user:self") {
    if (user.id === resource.id) {
      return {
        id: resource.id,
        username: resource.username,
        email: resource.email,
        features: resource.features,
        created_at: resource.created_at,
        updated_at: resource.updated_at,
      };
    }
  }

  if (feature === "read:session") {
    if (user.id === resource.user_id) {
      return {
        id: resource.id,
        token: resource.token,
        user_id: resource.user_id,
        created_at: resource.created_at,
        updated_at: resource.updated_at,
        expires_at: resource.expires_at,
      };
    }
  }

  if (feature === "create:invitation") {
    return {
      id: resource.id,
      url: resource.url,
      expires_at: resource.expires_at,
    };
  }

  if (feature === "read:invitation") {
    return {
      id: resource.id,
      expires_at: resource.expires_at,
    };
  }

  if (feature === "read:invitation:all") {
    return resource.map((invitation) => {
      return {
        id: invitation.id,
        note: invitation.note,
        url: invitation.url,
        created_at: invitation.created_at,
        expires_at: invitation.expires_at,
        used_at: invitation.used_at,
        used_by: invitation.used_by_username,
      };
    });
  }

  // Uma lista traz o resumo de cada lugar; um lugar sozinho vem completo.
  if (feature === "read:place" && Array.isArray(resource)) {
    return resource.map((place) => {
      const output = {
        slug: place.slug,
        name: place.name,
        category: place.category,
        city: place.city,
        summary: place.summary,
        price_level: place.price_level,
        open_status: place.open_status,
        photo: place.photos[0] || null,
      };

      if (can(user, "read:place:unpublished")) {
        output.published_at = place.published_at;
        output.verified_at = place.verified_at;
        output.missing_fields = place.missing_fields;
        output.missing_required_fields = place.missing_required_fields;
        output.is_outdated = place.is_outdated;
      }

      return output;
    });
  }

  if (feature === "read:place") {
    return {
      slug: resource.slug,
      name: resource.name,
      category: resource.category,
      city: resource.city,
      summary: resource.summary,
      address: resource.address,
      source: resource.source,
      verified_at: resource.verified_at,
      description: resource.description,
      latitude: resource.latitude,
      longitude: resource.longitude,
      phone: resource.phone,
      whatsapp: resource.whatsapp,
      instagram: resource.instagram,
      website: resource.website,
      opening_hours: resource.opening_hours,
      opening_note: resource.opening_note,
      closed_note: resource.closed_note,
      price_level: resource.price_level,
      price_note: resource.price_note,
      service_format: resource.service_format,
      menu_url: resource.menu_url,
      rules: resource.rules,
      accessibility: resource.accessibility,
      safety: resource.safety,
      keywords: resource.keywords,
      photos: resource.photos,
      published_at: resource.published_at,
      open_status: resource.open_status,
      missing_fields: resource.missing_fields,
      is_outdated: resource.is_outdated,
      upcoming_events: filterOutput(
        user,
        "read:event",
        resource.upcoming_events || [],
      ),
    };
  }

  // Como nos lugares: a lista traz o resumo; um evento sozinho vem completo.
  if (feature === "read:event" && Array.isArray(resource)) {
    return resource.map((event) => {
      const output = getEventSummary(user, event);

      if (can(user, "read:event:unpublished")) {
        output.published_at = event.published_at;
        output.verified_at = event.verified_at;
        output.missing_required_fields = event.missing_required_fields;
        output.is_outdated = event.is_outdated;
      }

      return output;
    });
  }

  if (feature === "read:event") {
    return {
      ...getEventSummary(user, resource),
      address: resource.address,
      description: resource.description,
      link_url: resource.link_url,
      photos: resource.photos,
      source: resource.source,
      verified_at: resource.verified_at,
      published_at: resource.published_at,
      is_over: resource.is_over,
      is_outdated: resource.is_outdated,
    };
  }

  if (feature === "read:report" && Array.isArray(resource)) {
    return resource.map((report) => filterOutput(user, feature, report));
  }

  if (feature === "read:report") {
    return {
      id: resource.id,
      kind: resource.kind,
      message: resource.message,
      username: resource.username,
      place: resource.place_slug
        ? { slug: resource.place_slug, name: resource.place_name }
        : null,
      event: resource.event_slug
        ? { slug: resource.event_slug, title: resource.event_title }
        : null,
      created_at: resource.created_at,
      resolved_at: resource.resolved_at,
    };
  }

  if (feature === "read:migration") {
    return resource.map((migration) => {
      return {
        path: migration.path,
        name: migration.name,
        timestamp: migration.timestamp,
      };
    });
  }

  if (feature === "read:status") {
    const output = {
      updated_at: resource.updated_at,
      dependencies: {
        database: {
          max_connections: resource.dependencies.database.max_connections,
          opened_connections: resource.dependencies.database.opened_connections,
        },
      },
    };

    if (can(user, "read:status:all")) {
      output.dependencies.database.version =
        resource.dependencies.database.version;
    }

    return output;
  }
}

function getEventSummary(user, event) {
  // Um lugar que voltou a ser rascunho só existe para a curadoria.
  const canReadPlace =
    event.place_published_at || can(user, "read:place:unpublished");

  return {
    slug: event.slug,
    title: event.title,
    summary: event.summary,
    city: event.city,
    starts_at: event.starts_at,
    ends_at: event.ends_at,
    price_level: event.price_level,
    price_note: event.price_note,
    photo: event.photos[0] || null,
    place:
      event.place_slug && canReadPlace
        ? { slug: event.place_slug, name: event.place_name }
        : null,
  };
}

function validateUser(user) {
  if (!user || !user.features) {
    throw new InternalServerError({
      cause: "É necessário fornecer `user` no model `authorization`.",
    });
  }
}

function validateFeature(feature) {
  if (!feature || !availableFeatures.has(feature)) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer uma `feature` conhecida no model `authorization`.",
    });
  }
}

function validateResource(resource) {
  if (!resource) {
    throw new InternalServerError({
      cause:
        "É necessário fornecer um `resource` em `authorization.filterOutput()`.",
    });
  }
}

const authorization = {
  can,
  filterOutput,
};

export default authorization;
