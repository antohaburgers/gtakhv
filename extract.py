import osmium,pickle
out=[]
for w in osmium.FileProcessor(__import__('sys').argv[1]).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
 if not len(w.nodes):continue
 n=w.nodes[0]
 if not n.location.valid():continue
 if 134.9<n.lon<135.17 and 48.30<n.lat<48.68:
  t=dict(w.tags)
  out.append((t,[(n.lon,n.lat) for n in w.nodes if n.location.valid()]))
pickle.dump(out,open('/tmp/out','wb'))
