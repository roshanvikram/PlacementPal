// L2-regularised logistic regression, fitted by gradient descent towards a prior (MAP estimate).
// With little data the weights stay near the prior; with more history they learn from the student.

export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const dot = (w, x) => w.reduce((s, wi, i) => s + wi * x[i], 0);

export function fitLogistic(X, y, { prior, lambda = 1, lr = 0.3, iterations = 400 } = {}) {
  const w = [...prior];
  const n = X.length;
  if (!n) return w;
  for (let it = 0; it < iterations; it++) {
    const grad = w.map((wi, j) => lambda * (wi - prior[j]) / n);
    for (let i = 0; i < n; i++) {
      const err = sigmoid(dot(w, X[i])) - y[i];
      for (let j = 0; j < w.length; j++) grad[j] += (err * X[i][j]) / n;
    }
    for (let j = 0; j < w.length; j++) w[j] -= lr * grad[j];
  }
  return w;
}

export const predict = (w, x) => sigmoid(dot(w, x));
