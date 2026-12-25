"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { ContactSpots, goesOn, walks, type Spot } from "./contact";

/** Someone on their feet: the ground is darker where they stand (or lie). */
export function useWalker(object: THREE.Object3D) {
  useEffect(() => walks(object), [object]);
}

/** Something that goes about, with the spots it leaves on the ground (they may change as it goes). */
export function useContact(object: THREE.Object3D | React.RefObject<THREE.Object3D | null>, spots: Spot[]) {
  useEffect(() => goesOn("current" in object ? object.current! : object, spots), [object, spots]);
}

/** The dark spots under everything that touches the ground of this scene. Mount it last: it follows where all the others went in this picture. */
export function Contact() {
  const spots = useMemo(() => new ContactSpots(), []);
  useEffect(() => () => spots.dispose(), [spots]);
  useFrame(() => spots.lay());
  return <primitive object={spots.mesh} />;
}
