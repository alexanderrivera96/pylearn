# Chapter 11: Classes and Objects

## What are Classes and Objects?

Python is an **object-oriented programming language**, which means it's built around the concept of *objects* — bundles of data and behaviour that model real-world (or conceptual) things.

Before we write any code, let's build an intuition with an analogy.

---

### The Blueprint Analogy

Think about a **house**. Before a single brick is laid, an architect draws a **blueprint**. The blueprint defines:

- How many rooms there are
- Where the doors and windows go
- What materials to use

The blueprint is **not** a house — it's the *plan* for building one. From a single blueprint you can build many houses. Each house built from it is called an **instance** of that blueprint.

In Python:

| Real World | Python |
|-----------|--------|
| Blueprint | **Class** |
| A house built from the blueprint | **Object (instance)** |
| Number of bedrooms | **Attribute** |
| Locking the front door | **Method** |

---

### Your First Class

Here's the simplest possible class in Python:

```python
class Dog:
    pass
```

`class` is the keyword. `Dog` is the name (by convention, class names use **PascalCase**). The body just has `pass` for now — a placeholder meaning "nothing here yet".

To create an **object** (instance) from this class:

```python
my_dog = Dog()
```

`my_dog` is now a `Dog` object. We *instantiated* the class.

---

### Adding Attributes with `__init__`

A class with no data isn't useful for long. We add data through a special method called `__init__` (short for *initialise*):

```python
class Dog:
    def __init__(self, name, breed, age):
        self.name = name
        self.breed = breed
        self.age = age
```

Breaking this down:

- `def __init__(self, ...)` — Python calls this automatically when you create a new object
- `self` — refers to the specific object being created (each `Dog` instance has its own `self`)
- `self.name = name` — stores `name` as an attribute *on this object*

Now we can create meaningful dogs:

```python
dog1 = Dog("Buddy", "Labrador", 3)
dog2 = Dog("Luna", "Husky", 5)

print(dog1.name)   # Buddy
print(dog2.breed)  # Husky
print(dog1.age)    # 3
```

Each `Dog` instance has its **own** copy of `name`, `breed`, and `age`. Changing `dog1.name` won't affect `dog2.name`.

---

### Adding Methods

A **method** is a function that belongs to a class. It defines *behaviour* — things the object can *do*:

```python
class Dog:
    def __init__(self, name, breed, age):
        self.name = name
        self.breed = breed
        self.age = age

    def bark(self):
        return f"{self.name} says: Woof!"

    def describe(self):
        return f"{self.name} is a {self.age}-year-old {self.breed}."
```

Calling methods:

```python
buddy = Dog("Buddy", "Labrador", 3)
print(buddy.bark())       # Buddy says: Woof!
print(buddy.describe())   # Buddy is a 3-year-old Labrador.
```

Notice that methods always take `self` as their first parameter — Python passes the instance automatically when you call `buddy.bark()`.

---

### Class vs Instance Attributes

There are two kinds of attributes:

**Instance attributes** — unique to each object, defined in `__init__`:

```python
class Dog:
    def __init__(self, name):
        self.name = name  # instance attribute
```

**Class attributes** — shared across *all* instances of the class:

```python
class Dog:
    species = "Canis familiaris"  # class attribute

    def __init__(self, name):
        self.name = name
```

```python
d1 = Dog("Rex")
d2 = Dog("Spot")

print(d1.species)  # Canis familiaris
print(d2.species)  # Canis familiaris
print(Dog.species) # Canis familiaris — accessed via the class itself
```

---

### Summary

| Concept | What it means |
|---------|--------------|
| `class` | A blueprint / template for objects |
| Object / Instance | A concrete thing created from a class |
| `__init__` | Special method that runs when an object is created |
| `self` | A reference to the current instance |
| Attribute | Data stored on an object (`self.name`) |
| Method | A function that belongs to a class |

---

> **Up next:** In the exercises below, you'll define your own classes, add attributes and methods, and see how object-oriented thinking can organise your code elegantly.
