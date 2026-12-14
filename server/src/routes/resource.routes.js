import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import { crudFactory } from '../controllers/crudFactory.js';
import { Task } from '../models/Task.js';
import { Contact } from '../models/Contact.js';
import { Question } from '../models/Question.js';
import { Document } from '../models/Document.js';
import * as s from '../validators/resources.schema.js';

// Wires one model to GET / POST / PATCH /:id / DELETE /:id with validation.
function resourceRouter(controller, { createSchema, updateSchema, querySchema }) {
  const router = Router();
  router.use(requireAuth);
  router
    .route('/')
    .get(validate({ query: querySchema }), controller.list)
    .post(validate({ body: createSchema }), controller.create);
  router
    .route('/:id')
    .patch(validate({ params: idParams, body: updateSchema }), controller.update)
    .delete(validate({ params: idParams }), controller.remove);
  return router;
}

export const taskRoutes = resourceRouter(
  crudFactory(Task, {
    name: 'Task',
    filterFields: ['done', 'application'],
    sort: { done: 1, dueDate: 1, createdAt: -1 },
    populate: 'application',
  }),
  {
    createSchema: s.createTaskSchema,
    updateSchema: s.updateTaskSchema,
    querySchema: s.taskQuerySchema,
  }
);

export const contactRoutes = resourceRouter(
  crudFactory(Contact, {
    name: 'Contact',
    searchFields: ['name', 'company', 'title'],
    filterFields: ['relation', 'application'],
    sort: { name: 1 },
    populate: 'application',
  }),
  {
    createSchema: s.createContactSchema,
    updateSchema: s.updateContactSchema,
    querySchema: s.contactQuerySchema,
  }
);

export const questionRoutes = resourceRouter(
  crudFactory(Question, {
    name: 'Question',
    searchFields: ['question', 'company', 'answer'],
    filterFields: ['topic', 'difficulty', 'status', 'application'],
    populate: 'application',
  }),
  {
    createSchema: s.createQuestionSchema,
    updateSchema: s.updateQuestionSchema,
    querySchema: s.questionQuerySchema,
  }
);

export const documentRoutes = resourceRouter(
  crudFactory(Document, {
    name: 'Document',
    filterFields: ['kind'],
    sort: { isPrimary: -1, updatedAt: -1 },
    // Only one primary document per kind: marking one clears the others.
    beforeSave: async (doc) => {
      if (doc.isPrimary && doc.isModified('isPrimary')) {
        await Document.updateMany(
          { user: doc.user, kind: doc.kind, _id: { $ne: doc._id } },
          { isPrimary: false }
        );
      }
    },
  }),
  {
    createSchema: s.createDocumentSchema,
    updateSchema: s.updateDocumentSchema,
    querySchema: s.documentQuerySchema,
  }
);
