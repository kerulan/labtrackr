/**
 * Words that mean nearly the same thing to someone looking for a lab or a listing. Searching for any word in a
 * group also finds the others, ranked below results that use the word itself.
 *
 * Written by hand from the words the PIs' summaries really use. Each entry is the START of a word
 * ("synap" covers synapse, synapses, synaptic); entries with a space match as a phrase. Keep groups
 * tight: a loose group (such as "drug" with "therapy") makes every search return half the list.
 */
export const RELATED_WORDS: ReadonlyArray<ReadonlyArray<string>> = [
  ["synap", "neuron", "neural", "axon", "nerve"],
  ["brain", "cognit", "cortex", "cortical", "cerebr"],
  ["dementia", "alzheimer", "parkinson", "neurodegenerat"],
  ["neurotech", "neurostimulat", "brain stimulation", "neural interface", "brain computer", "neuroprosthe"],
  ["psychiatr", "mental health", "depress", "psychosis", "schizophren"],
  ["biofilm", "quorum", "pseudomonas"],
  ["bacteri", "microbe", "microbial", "salmonella", "staphylococc", "streptococc", "pseudomonas", "klebsiella", "mycobacter"],
  ["antibiotic", "antimicrobial", "antibacterial"],
  ["tubercul", "mycobacter"],
  ["virus", "viral", "virolog", "influenza", "coronavirus", "sars", "hiv", "htlv", "zika"],
  ["fungus", "fungi", "fungal", "aspergill", "yeast", "candida"],
  ["parasit", "malaria", "plasmodium", "trypanosom"],
  ["microbiome", "microbiota", "gut bacteria"],
  ["vaccin", "immunis", "immuniz"],
  ["immun", "antibod", "t cell", "b cell", "lymphocyte"],
  ["crispr", "gene editing", "genome editing", "gene drive"],
  ["epigen", "chromatin", "dna methylation"],
  ["bioinformat", "computational", "machine learning", "mathematical model"],
  ["ai", "artificial intelligence", "machine learning", "deep learning"],
  ["cryo em", "crystallograph", "structural biolog", "protein structure"],
  ["cancer", "tumour", "tumor", "oncolog", "carcino", "leukaemia", "leukemia", "lymphoma", "metasta"],
  ["leukaemia", "leukemia"],
  ["haemat", "hemat", "blood"],
  ["heart", "cardiac", "cardio", "atrial", "coronary"],
  ["lung", "pulmon", "airway", "respirat"],
  ["kidney", "renal", "nephro"],
  ["liver", "hepat"],
  ["gut", "bowel", "intestin", "gastro"],
  ["diabet", "insulin", "glucose"],
  ["obes", "appetite", "body weight"],
  ["pregnan", "placent", "preterm", "gestation"],
  ["fertil", "reproduct", "sperm", "ovarian", "endometri"],
  ["embryo", "developmental biolog"],
  ["stem cell", "regenerat"],
  ["sleep", "circadian"],
  ["ecolog", "ecosystem", "biodivers", "conservation"],
  ["plant", "photosynth", "chloroplast", "crop"],
  ["insect", "drosophila", "fruit fl", "mosquito"],
];
