// Register each migrated template with its generated routes and supported variants.
// Note counts belong to the guide, never to the shared stage behavior.
export const templates=[
 {page:'finder',paths:['/viri/en/','/viri/'],components:['shell','finder','share']},
 {page:'sets',paths:['/viri/en/scripture-sets','/viri/svetopisemski-sklopi'],components:['shell','library','share']},
 {page:'meeting',paths:['/viri/en/discovery-bible-study','/viri/odkrivanje-svetega-pisma'],
  components:['shell','stages','share'],notes:[5,3,3],variants:['settings','picker','privacy-info']}
];
