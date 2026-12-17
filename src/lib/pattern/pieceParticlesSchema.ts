import { z } from "zod";
import { PIECE_PARTICLE_RANGE } from "./pieceParticleRange";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** Particle distance per piece (`GarmentSpec.pieceParticles`, mm), checked wherever a spec comes in: the drape service and the saved design. */
export const pieceParticlesSchema = z.partialRecord(clothPieceIdSchema, z.number().min(PIECE_PARTICLE_RANGE.min).max(PIECE_PARTICLE_RANGE.max));
