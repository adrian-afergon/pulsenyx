/**
 * Either monad for functional error handling
 * Represents a value that is either Right (success) or Left (error)
 */

export class Left<E, A> {
  readonly kind = "left" as const;

  constructor(readonly value: E) {}

  isLeft(): this is Left<E, A> {
    return true;
  }

  isRight(): this is Right<E, A> {
    return false;
  }

  fold<B>(onLeft: (e: E) => B, _onRight: (a: A) => B): B {
    return onLeft(this.value);
  }

  map<B>(_: (a: A) => B): Either<E, B> {
    return this as unknown as Left<E, B>;
  }

  mapLeft<F>(f: (e: E) => F): Either<F, A> {
    return new Left(f(this.value));
  }

  flatMap<B>(_: (a: A) => Either<E, B>): Either<E, B> {
    return this as unknown as Left<E, B>;
  }

  getOrElse(fallback: A): A {
    return fallback;
  }
}

export class Right<E, A> {
  readonly kind = "right" as const;

  constructor(readonly value: A) {}

  isLeft(): this is Left<E, A> {
    return false;
  }

  isRight(): this is Right<E, A> {
    return true;
  }

  fold<B>(_: (e: E) => B, onRight: (a: A) => B): B {
    return onRight(this.value);
  }

  map<B>(f: (a: A) => B): Either<E, B> {
    return new Right(f(this.value));
  }

  mapLeft<F>(_: (e: E) => F): Either<F, A> {
    return this as unknown as Right<F, A>;
  }

  flatMap<B>(f: (a: A) => Either<E, B>): Either<E, B> {
    return f(this.value);
  }

  getOrElse(_: A): A {
    return this.value;
  }
}

export type Either<E, A> = Left<E, A> | Right<E, A>;

export const Either = {
  left: <E, A = never>(e: E): Either<E, A> => new Left(e),
  right: <A, E = never>(a: A): Either<E, A> => new Right(a),
  isLeft: <E, A>(either: Either<E, A>): either is Left<E, A> => either.isLeft(),
  isRight: <E, A>(either: Either<E, A>): either is Right<E, A> => either.isRight(),
};
